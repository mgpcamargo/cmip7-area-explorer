#!/usr/bin/env python3
"""
Build real CMIP7 Assessment Fast Track (CMIP7-AFT) warming preview grids
directly from live ESGF-NG STAC holdings for monthly near-surface air
temperature (tas_tavg-h2m-hxy-u, 1985-2014 baseline):

  - Auto-discovers every published CMIP7 source_id with paired historical +
    ScenarioMIP (scen7-vl, scen7-m, scen7-h) monthly tas runs.
  - Standard multi-decade windows: near (2030-2050) and late (2070-2100).
  - Smooth 11-year centered timeline keyframes every 5 years (2025..2100)
    so the UI can scrub or play any single year (2025-2100) cleanly.

Packs grids compactly as Base64 Uint8 (0.1 degC resolution, offset -5.0 degC)
into data/cmip7-warming-preview.js.

Safety guards (for unattended monthly CI runs):
  - Never downgrades a scenario to fewer models if an ESGF mirror is down.
  - Leaves data/cmip7-warming-preview.js untouched if no new models or
    variants were published since the existing bundle (unless --force).
"""

import argparse
import base64
import json
import os
import re
import tempfile
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

import numpy as np

xr = None  # Lazy-imported in Phase 3 after download threads finish (macOS HDF5 safety)

STAC_URL = "https://discovery.east.esgf.io/search"
SCENARIOS = ["scen7-vl", "scen7-m", "scen7-h"]
WINDOWS = {
    "near": (2030, 2050),
    "late": (2070, 2100),
}
TIMELINE_YEARS = list(range(2025, 2101, 5))  # 16 keyframes: 2025, 2030, ..., 2100
BASELINE = (1985, 2014)

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(REPO_ROOT, "data", "cmip7-warming-preview.js")
CACHE_DIR = os.environ.get(
    "CMIP7_PREVIEW_CACHE",
    os.path.join(tempfile.gettempdir(), "cmip7_preview_cache"),
)
os.makedirs(CACHE_DIR, exist_ok=True)

# 3 deg map grid (120x60 = 7,200 bytes/frame) + 10 deg per-model spread grid (36x18 = 648 bytes/frame)
LON_MAP = np.arange(-178.5, 180.0, 3.0)
LAT_MAP = np.arange(-88.5, 90.0, 3.0)
LON_MOD = np.arange(-175.0, 180.0, 10.0)
LAT_MOD = np.arange(-85.0, 90.0, 10.0)

PACK_OFFSET = -5.0
PACK_SCALE = 0.1
MAX_EXPERIMENT_BYTES = 450_000_000  # Skip ultra-high-res multi-GB runs when regridding to 3 deg preview


def pack_u8_b64(arr_2d):
    q = np.clip(np.rint((arr_2d - PACK_OFFSET) / PACK_SCALE), 0, 255).astype(np.uint8)
    return base64.b64encode(q.tobytes()).decode("ascii")


def load_existing_payload(path):
    if not os.path.exists(path):
        return None
    try:
        raw = open(path, "r", encoding="utf-8").read()
        idx = raw.find("{")
        end = raw.rfind("}")
        if idx < 0 or end <= idx:
            return None
        return json.loads(raw[idx : end + 1])
    except Exception:
        return None


def scenario_signature(sc_obj):
    return sorted(
        (m.get("id", ""), m.get("histVariant", ""), m.get("scenVariant", ""))
        for m in (sc_obj.get("models") or [])
    )


def query_stac(experiment_id, max_pages=6):
    base_body = {
        "collections": ["CMIP7"],
        "limit": 100,
        "filter": {
            "op": "and",
            "args": [
                {"op": "=", "args": [{"property": "latest"}, "true"]},
                {"op": "=", "args": [{"property": "cmip7:experiment_id"}, experiment_id]},
                {"op": "=", "args": [{"property": "cmip7:variable_branded_name"}, "tas_tavg-h2m-hxy-u"]},
                {"op": "=", "args": [{"property": "cmip7:frequency"}, "mon"]},
            ],
        },
    }

    features = []
    next_url = STAC_URL
    next_method = "POST"
    next_body = dict(base_body)

    for _ in range(max_pages):
        if next_method == "POST":
            req = urllib.request.Request(
                next_url,
                data=json.dumps(next_body).encode("utf-8"),
                headers={"Content-Type": "application/json", "User-Agent": "CMIP7-Area-Explorer/1.4"},
            )
        else:
            req = urllib.request.Request(
                next_url,
                headers={"User-Agent": "CMIP7-Area-Explorer/1.4"},
            )
        with urllib.request.urlopen(req, timeout=30) as resp:
            page = json.loads(resp.read().decode("utf-8"))
        batch = page.get("features") or []
        features.extend(batch)

        nxt = next((lk for lk in (page.get("links") or []) if lk.get("rel") == "next"), None)
        if not nxt or not batch:
            break
        next_url = nxt.get("href") or STAC_URL
        next_method = (nxt.get("method") or "GET").upper()
        if next_method == "POST":
            body_patch = nxt.get("body") or {}
            next_body = {**base_body, **body_patch} if nxt.get("merge", True) else body_patch
        else:
            next_body = None

    return features


def variant_sort_key(variant):
    m = re.match(r"r(\d+)i(\d+)p(\d+)f(\d+)", variant or "")
    if m:
        return tuple(int(g) for g in m.groups())
    return (9999, 9999, 9999, 9999)


def total_nc_size(feature):
    assets = feature.get("assets") or {}
    return sum(int(meta.get("file:size") or 0) for fn, meta in assets.items() if fn.endswith(".nc"))


def pick_feature(features, model, preferred_variant=None):
    cands = [f for f in features if (f.get("properties") or {}).get("cmip7:source_id") == model]
    if not cands:
        return None
    if preferred_variant:
        exact = [f for f in cands if (f.get("properties") or {}).get("cmip7:variant_label") == preferred_variant]
        if exact:
            exact.sort(key=total_nc_size)
            return exact[0]
    cands.sort(key=lambda f: (variant_sort_key((f.get("properties") or {}).get("cmip7:variant_label", "")), total_nc_size(f)))
    return cands[0]


def asset_overlaps_range(fname, yr_start, yr_end):
    m = re.search(r"_(\d{4})\d{2}-(\d{4})\d{2}\.nc$", fname)
    if not m:
        return True
    a, b = int(m.group(1)), int(m.group(2))
    return not (b < yr_start or a > yr_end)


def select_asset_specs(feature, ranges):
    assets = feature.get("assets") or {}
    specs = []
    for fname, meta in sorted(assets.items()):
        href = meta.get("href", "")
        if not href.startswith("http") or not fname.endswith(".nc"):
            continue
        if not any(asset_overlaps_range(fname, a, b) for a, b in ranges):
            continue
        specs.append((fname, href, int(meta.get("file:size") or 0)))
    return specs


def has_valid_size_and_magic(path, expected_size):
    if not os.path.exists(path):
        return False
    sz = os.path.getsize(path)
    if sz < 10000:
        return False
    if expected_size and sz < int(expected_size * 0.99):
        return False
    try:
        with open(path, "rb") as f:
            head = f.read(4)
        return head in (b"\x89HDF", b"CDF\x01", b"CDF\x02")
    except Exception:
        return False


def download_one_file(spec):
    fname, href, expected_size = spec
    local_path = os.path.join(CACHE_DIR, fname)
    if has_valid_size_and_magic(local_path, expected_size):
        return fname, local_path, "cache"

    if os.path.exists(local_path):
        os.remove(local_path)
    part = local_path + ".part"
    t0 = time.monotonic()
    print(f"  [dl] {fname} ({expected_size / 1e6:.1f} MB)", flush=True)
    req = urllib.request.Request(href, headers={"User-Agent": "CMIP7-Area-Explorer/1.4"})
    got = 0
    with urllib.request.urlopen(req, timeout=20) as r, open(part, "wb") as out:
        while True:
            chunk = r.read(256 * 1024)
            if not chunk:
                break
            out.write(chunk)
            got += len(chunk)
            elapsed = time.monotonic() - t0
            if elapsed > 16 and (got / elapsed) < 120_000:
                raise TimeoutError(f"Slow mirror (<120 KB/s): {fname}")
            if elapsed > 60:
                raise TimeoutError(f"Download exceeded 60s: {fname}")
    os.replace(part, local_path)
    if not has_valid_size_and_magic(local_path, expected_size):
        os.remove(local_path)
        raise IOError(f"Incomplete/invalid NetCDF: {fname}")
    return fname, local_path, f"ok ({time.monotonic() - t0:.1f}s)"


def safe_date(yr, month, day, cal):
    if cal == "360_day":
        day = min(day, 30)
    elif cal in ("365_day", "noleap") and month == 2:
        day = min(day, 28)
    return f"{yr:04d}-{month:02d}-{day:02d}"


def open_tas_da(nc_paths):
    opened = [xr.open_dataset(p, use_cftime=True) for p in nc_paths]
    ds = (
        opened[0]
        if len(opened) == 1
        else xr.concat(opened, dim="time", data_vars="minimal", coords="minimal", compat="override")
    )
    var_name = "tas" if "tas" in ds.data_vars else list(ds.data_vars)[0]
    da = ds[var_name]
    lat_name = next((c for c in ("lat", "latitude") if c in da.coords), None)
    lon_name = next((c for c in ("lon", "longitude") if c in da.coords), None)
    if not lat_name or not lon_name or da[lat_name].ndim != 1 or da[lon_name].ndim != 1:
        raise ValueError("Skipping non-rectilinear / unstructured tas grid")
    if float(da[lon_name].max()) > 180.0:
        da = da.assign_coords({lon_name: ((da[lon_name] + 180.0) % 360.0) - 180.0})
    da = da.sortby(lon_name).sortby(lat_name)
    return opened, da, lat_name, lon_name


def regrid_cyclic(da_2d, lat_name, lon_name, target_lons, target_lats):
    lons = da_2d[lon_name].values
    vals = da_2d.values
    lon_ext = np.concatenate(([lons[-1] - 360.0], lons, [lons[0] + 360.0]))
    val_ext = np.concatenate((vals[:, -1:], vals, vals[:, :1]), axis=1)
    padded = xr.DataArray(
        val_ext,
        coords={lat_name: da_2d[lat_name].values, lon_name: lon_ext},
        dims=(lat_name, lon_name),
    )
    interp = padded.interp(
        {lat_name: target_lats, lon_name: target_lons},
        method="linear",
        kwargs={"fill_value": "extrapolate"},
    )
    return interp.values


def area_weighted_global_mean(grid_2d, lats):
    w = np.cos(np.deg2rad(lats))[:, None]
    w2d = np.broadcast_to(w, grid_2d.shape)
    valid = np.isfinite(grid_2d)
    return float(np.sum(grid_2d[valid] * w2d[valid]) / np.sum(w2d[valid]))


def compute_slice_mean(da, lat_name, lon_name, y0, y1):
    cal = getattr(da["time"].dt, "calendar", "standard")
    t0 = safe_date(y0, 1, 1, cal)
    t1 = safe_date(y1, 12, 31, cal)
    sub = da.sel(time=slice(t0, t1))
    if sub.sizes.get("time", 0) < 36:
        raise ValueError(f"Insufficient steps ({sub.sizes.get('time', 0)}) for {y0}-{y1}")
    m = sub.mean("time", skipna=True).load()
    return regrid_cyclic(m, lat_name, lon_name, LON_MAP, LAT_MAP)


def main():
    parser = argparse.ArgumentParser(description="Build CMIP7 Warming Preview dataset from live ESGF-NG STAC")
    parser.add_argument("--force", action="store_true", help="Always rewrite output even if model list is unchanged")
    args = parser.parse_args()

    existing = load_existing_payload(OUT_PATH)

    print("Phase 1: Querying live ESGF-NG STAC catalogs (auto-discovering all CMIP7 models)...", flush=True)
    stac_by_exp = {exp: query_stac(exp) for exp in ["historical"] + SCENARIOS}
    for exp, feats in stac_by_exp.items():
        print(f"  {exp}: {len(feats)} features", flush=True)

    hist_models = {
        (f.get("properties") or {}).get("cmip7:source_id")
        for f in stac_by_exp["historical"]
        if (f.get("properties") or {}).get("cmip7:source_id")
    }
    scen_models = set()
    for scen in SCENARIOS:
        for f in stac_by_exp[scen]:
            sid = (f.get("properties") or {}).get("cmip7:source_id")
            if sid:
                scen_models.add(sid)

    discovered_models = sorted(hist_models & scen_models)
    print(f"  Auto-discovered {len(discovered_models)} paired models: {', '.join(discovered_models)}", flush=True)

    plan_hist = {}
    plan_scen = {s: {} for s in SCENARIOS}
    all_specs = {}
    future_full_span = [(2022, 2100)]

    for model in discovered_models:
        h_feat = pick_feature(stac_by_exp["scen7-h"], model)
        if not h_feat:
            for alt in SCENARIOS:
                h_feat = pick_feature(stac_by_exp[alt], model)
                if h_feat:
                    break
        pref_var = (h_feat.get("properties") or {}).get("cmip7:variant_label") if h_feat else None
        hist_feat = pick_feature(stac_by_exp["historical"], model, preferred_variant=pref_var)
        if not hist_feat:
            continue
        hist_var = (hist_feat.get("properties") or {}).get("cmip7:variant_label", "")
        h_specs = select_asset_specs(hist_feat, [BASELINE])
        if not h_specs or sum(sp[2] for sp in h_specs) > MAX_EXPERIMENT_BYTES:
            continue
        plan_hist[model] = (hist_var, [sp[0] for sp in h_specs])
        for sp in h_specs:
            all_specs[sp[0]] = sp

        for scen in SCENARIOS:
            s_feat = pick_feature(stac_by_exp[scen], model, preferred_variant=hist_var)
            if not s_feat:
                continue
            s_var = (s_feat.get("properties") or {}).get("cmip7:variant_label", "")
            s_specs = select_asset_specs(s_feat, future_full_span)
            if not s_specs or sum(sp[2] for sp in s_specs) > MAX_EXPERIMENT_BYTES:
                continue
            plan_scen[scen][model] = (s_var, [sp[0] for sp in s_specs])
            for sp in s_specs:
                all_specs[sp[0]] = sp

    print(f"\nPhase 2: Checking/fetching {len(all_specs)} NetCDF assets...", flush=True)
    downloaded = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        fut_map = {pool.submit(download_one_file, sp): fname for fname, sp in all_specs.items()}
        for fut in as_completed(fut_map):
            fname = fut_map[fut]
            try:
                fn, path, status = fut.result()
                downloaded[fn] = path
                if status != "cache":
                    print(f"  [{status}] {fn}", flush=True)
            except Exception as exc:
                print(f"  [skip file] {fname}: {exc}", flush=True)

    # Phase 3: Single-threaded xarray processing
    global xr
    import xarray as _xr
    xr = _xr
    print("\nPhase 3: Computing real CMIP7-AFT windows + 2025..2100 timelapse keyframes...", flush=True)

    baselines = {}
    for model, (hist_var, fnames) in plan_hist.items():
        if not all(fn in downloaded for fn in fnames):
            continue
        opened = []
        try:
            opened, da, lat_n, lon_n = open_tas_da([downloaded[fn] for fn in fnames])
            grid_h = compute_slice_mean(da, lat_n, lon_n, BASELINE[0], BASELINE[1])
            baselines[model] = {"grid": grid_h, "variant": hist_var}
            print(f"  [baseline ok] {model} ({hist_var})", flush=True)
        except Exception as exc:
            print(f"  [skip baseline] {model}: {exc}", flush=True)
        finally:
            for d in opened:
                try:
                    d.close()
                except Exception:
                    pass

    payload = {
        "meta": {
            "generated_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "source": "ESGF-NG STAC (discovery.east.esgf.io)",
            "variable": "tas_tavg-h2m-hxy-u",
            "baseline": "1985-2014",
            "encoding": "u8b64",
            "offset": PACK_OFFSET,
            "scale": PACK_SCALE,
            "units": "degC",
            "timelineYears": TIMELINE_YEARS,
            "timelineWindowYears": 11,
            "grid": {
                "lonStart": float(LON_MAP[0]),
                "latStart": float(LAT_MAP[0]),
                "step": 3.0,
                "nLon": len(LON_MAP),
                "nLat": len(LAT_MAP),
            },
            "modelGrid": {
                "lonStart": float(LON_MOD[0]),
                "latStart": float(LAT_MOD[0]),
                "step": 10.0,
                "nLon": len(LON_MOD),
                "nLat": len(LAT_MOD),
            },
        },
        "scenarios": {},
    }

    for scen in SCENARIOS:
        sc_out = {
            "models": [],
            "windows": {
                "near": {"label": "2030–2050", "mean": "", "globalMean": 0.0, "perModel": {}},
                "late": {"label": "2070–2100", "mean": "", "globalMean": 0.0, "perModel": {}},
            },
            "timeline": {
                "frames": [],
                "globalMeans": [],
                "perModel": {},
            },
        }
        payload["scenarios"][scen] = sc_out

        acc_win = {"near": [], "late": []}
        acc_tl = {yr: [] for yr in TIMELINE_YEARS}

        for model in discovered_models:
            if model not in baselines or model not in plan_scen[scen]:
                continue
            s_var, fnames = plan_scen[scen][model]
            if not all(fn in downloaded for fn in fnames):
                continue

            b_grid = baselines[model]["grid"]
            opened = []
            try:
                opened, da, lat_n, lon_n = open_tas_da([downloaded[fn] for fn in fnames])
                win_grids = {}
                win_mod = {}
                for wkey, (y0, y1) in WINDOWS.items():
                    dt_map = compute_slice_mean(da, lat_n, lon_n, y0, y1) - b_grid
                    da_dt = xr.DataArray(dt_map, coords={"lat": LAT_MAP, "lon": LON_MAP}, dims=("lat", "lon"))
                    dt_mod = regrid_cyclic(da_dt, "lat", "lon", LON_MOD, LAT_MOD)
                    win_grids[wkey] = dt_map
                    win_mod[wkey] = dt_mod

                tl_grids = {}
                tl_mod_list = []
                for yr in TIMELINE_YEARS:
                    y0 = max(2022, yr - 5)
                    y1 = min(2100, yr + 5)
                    dt_map = compute_slice_mean(da, lat_n, lon_n, y0, y1) - b_grid
                    da_dt = xr.DataArray(dt_map, coords={"lat": LAT_MAP, "lon": LON_MAP}, dims=("lat", "lon"))
                    dt_mod = regrid_cyclic(da_dt, "lat", "lon", LON_MOD, LAT_MOD)
                    tl_grids[yr] = dt_map
                    tl_mod_list.append(pack_u8_b64(dt_mod))

                sc_out["models"].append({"id": model, "histVariant": baselines[model]["variant"], "scenVariant": s_var})
                for wkey in WINDOWS:
                    acc_win[wkey].append(win_grids[wkey])
                    sc_out["windows"][wkey]["perModel"][model] = pack_u8_b64(win_mod[wkey])
                for yr in TIMELINE_YEARS:
                    acc_tl[yr].append(tl_grids[yr])
                sc_out["timeline"]["perModel"][model] = tl_mod_list

                print(
                    f"  [{scen}] {model}: 2025=+{area_weighted_global_mean(tl_grids[2025], LAT_MAP):.2f}°C -> 2100=+{area_weighted_global_mean(tl_grids[2100], LAT_MAP):.2f}°C",
                    flush=True,
                )
            except Exception as exc:
                print(f"  [warn] {scen} {model}: {exc}", flush=True)
            finally:
                for d in opened:
                    try:
                        d.close()
                    except Exception:
                        pass

        for wkey in WINDOWS:
            if not acc_win[wkey]:
                continue
            mean_map = np.mean(np.stack(acc_win[wkey], axis=0), axis=0)
            gm = area_weighted_global_mean(mean_map, LAT_MAP)
            sc_out["windows"][wkey]["globalMean"] = round(gm, 2)
            sc_out["windows"][wkey]["mean"] = pack_u8_b64(mean_map)

        for yr in TIMELINE_YEARS:
            if not acc_tl[yr]:
                continue
            mean_map = np.mean(np.stack(acc_tl[yr], axis=0), axis=0)
            gm = area_weighted_global_mean(mean_map, LAT_MAP)
            sc_out["timeline"]["frames"].append(pack_u8_b64(mean_map))
            sc_out["timeline"]["globalMeans"].append(round(gm, 2))

        if sc_out["timeline"]["globalMeans"]:
            print(
                f"==> {scen}: {len(sc_out['models'])} models, {len(sc_out['timeline']['frames'])} timeline keyframes "
                f"(2025={sc_out['timeline']['globalMeans'][0]} -> 2100={sc_out['timeline']['globalMeans'][-1]})",
                flush=True,
            )
        else:
            print(f"==> {scen}: 0 models built", flush=True)

    # Per-scenario regression guard: never lose models due to a temporary ESGF mirror outage
    if existing and not args.force:
        ex_scens = existing.get("scenarios") or {}
        for scen in SCENARIOS:
            old_sc = ex_scens.get(scen)
            new_sc = payload["scenarios"][scen]
            old_n = len((old_sc or {}).get("models") or [])
            new_n = len(new_sc.get("models") or [])
            incomplete = (
                new_n == 0
                or not new_sc["windows"]["near"]["mean"]
                or not new_sc["windows"]["late"]["mean"]
                or len(new_sc["timeline"]["frames"]) != len(TIMELINE_YEARS)
            )
            if old_sc and (incomplete or new_n < old_n):
                print(
                    f"[guard] Keeping existing {scen} ({old_n} models) instead of degraded fetch ({new_n} models).",
                    flush=True,
                )
                payload["scenarios"][scen] = old_sc

        changed = any(
            scenario_signature(payload["scenarios"][s]) != scenario_signature(ex_scens.get(s) or {})
            for s in SCENARIOS
        )
        if not changed:
            print("\nNo new CMIP7 models or variants found since existing bundle; leaving file unchanged.", flush=True)
            return

    js = (
        "// Auto-generated from live ESGF-NG CMIP7-AFT outputs via scripts/build_cmip7_preview.py\n"
        "// Real multi-model mean ΔT (tas_tavg-h2m-hxy-u, Uint8 Base64 packed at 0.1 degC, offset -5.0)\n"
        "window.CMIP7_WARMING_PREVIEW = "
        + json.dumps(payload, separators=(",", ":"))
        + ";\n"
    )
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"\nWrote {OUT_PATH} ({os.path.getsize(OUT_PATH) / 1024:.1f} KB)", flush=True)


if __name__ == "__main__":
    main()
