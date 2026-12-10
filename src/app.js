(function () {
  "use strict";

  // Savric et al. (2011) Natural Earth projection constants
  const A0 = 0.8707, A1 = -0.131979, A2 = -0.013791, A3 = 0.003971, A4 = -0.001529;
  const B0 = 1.007226, B1 = 0.015085, B2 = -0.044475, B3 = 0.028874, B4 = -0.005916;
  const NE_MAX_X = 2.735384723480633;
  const NE_MAX_Y = 1.422390506730596;

  const STAC_ENDPOINTS = [
    "https://discovery.east.esgf.io/search",
    "https://api.stac.esgf.ceda.ac.uk/search"
  ];

  // Live-verified CMIP7 Branded Variables Catalog (ESGF-NG / MIP-DS7)
  const VARIABLES = [
    { id: "tas", branded: "tas_tavg-h2m-hxy-u", compound: "atmos.tas_tavg-h2m-hxy-u.mon.glb", desc: "Near-Surface Air Temperature (2m mean)", domain: "atmos", mask: "u", freq: "mon, day", cmip6: "Amon.tas", defaultGrid: "g110" },
    { id: "tas", branded: "tas_tmax-h2m-hxy-u", compound: "atmos.tas_tmax-h2m-hxy-u.day.glb", desc: "Daily Max Near-Surface Air Temp (2m)", domain: "atmos", mask: "u", freq: "day", cmip6: "day.tasmax", defaultGrid: "g110", key: "tasmax" },
    { id: "tas", branded: "tas_tmin-h2m-hxy-u", compound: "atmos.tas_tmin-h2m-hxy-u.day.glb", desc: "Daily Min Near-Surface Air Temp (2m)", domain: "atmos", mask: "u", freq: "day", cmip6: "day.tasmin", defaultGrid: "g110", key: "tasmin" },
    { id: "pr", branded: "pr_tavg-u-hxy-u", compound: "atmos.pr_tavg-u-hxy-u.mon.glb", desc: "Precipitation Flux", domain: "atmos", mask: "u", freq: "mon, day", cmip6: "Amon.pr / day.pr", defaultGrid: "g110" },
    { id: "psl", branded: "psl_tavg-u-hxy-u", compound: "atmos.psl_tavg-u-hxy-u.mon.glb", desc: "Sea Level Pressure", domain: "atmos", mask: "u", freq: "mon, day", cmip6: "Amon.psl", defaultGrid: "g110" },
    { id: "uas", branded: "uas_tavg-h10m-hxy-u", compound: "atmos.uas_tavg-h10m-hxy-u.mon.glb", desc: "Eastward Near-Surface Wind (10m)", domain: "atmos", mask: "u", freq: "mon, day", cmip6: "Amon.uas", defaultGrid: "g108" },
    { id: "rsds", branded: "rsds_tavg-u-hxy-u", compound: "atmos.rsds_tavg-u-hxy-u.mon.glb", desc: "Surface Downwelling Shortwave Radiation", domain: "atmos", mask: "u", freq: "mon, day", cmip6: "Amon.rsds", defaultGrid: "g110" },
    { id: "tos", branded: "tos_tavg-u-hxy-sea", compound: "ocean.tos_tavg-u-hxy-sea.mon.glb", desc: "Sea Surface Temperature", domain: "ocean", mask: "sea", freq: "mon", cmip6: "Omon.tos", defaultGrid: "g126" },
    { id: "zos", branded: "zos_tavg-u-hxy-sea", compound: "ocean.zos_tavg-u-hxy-sea.mon.glb", desc: "Sea Surface Height Above Geoid", domain: "ocean", mask: "sea", freq: "mon", cmip6: "Omon.zos", defaultGrid: "g126" },
    { id: "sos", branded: "sos_tavg-u-hxy-sea", compound: "ocean.sos_tavg-u-hxy-sea.mon.glb", desc: "Sea Surface Salinity", domain: "ocean", mask: "sea", freq: "mon", cmip6: "Omon.sos", defaultGrid: "g126" },
    { id: "mrso", branded: "mrso_tavg-u-hxy-lnd", compound: "land.mrso_tavg-u-hxy-lnd.mon.glb", desc: "Total Soil Moisture Content", domain: "land", mask: "lnd", freq: "mon", cmip6: "Lmon.mrso", defaultGrid: "g110" },
    { id: "lai", branded: "lai_tavg-u-hxy-lnd", compound: "land.lai_tavg-u-hxy-lnd.mon.glb", desc: "Leaf Area Index", domain: "land", mask: "lnd", freq: "mon", cmip6: "Lmon.lai", defaultGrid: "g110" },
    { id: "siconc", branded: "siconc_tavg-u-hxy-u", compound: "seaIce.siconc_tavg-u-hxy-u.mon.glb", desc: "Sea-Ice Area Percentage", domain: "seaIce", mask: "u", freq: "mon", cmip6: "SImon.siconc", defaultGrid: "g126" },
    { id: "fgco2", branded: "fgco2_tavg-u-hxy-sea", compound: "ocnBgchem.fgco2_tavg-u-hxy-sea.mon.glb", desc: "Surface Downward Mass Flux of CO2", domain: "ocnBgchem", mask: "sea", freq: "mon", cmip6: "Omon.fgco2", defaultGrid: "g126" }
  ].map(v => ({ ...v, rowKey: v.key || v.id }));

  const WORLD = window.WORLD_50M || window.WORLD_110M || { countries: [], lakes: [] };

  const RASTER_LAYERS = {
    satellite: {
      id: "s2cloudless-2024",
      label: "Satellite",
      attrib: "Imagery: Copernicus Sentinel-2 Cloudless (EOX) · CC-BY-4.0"
    }
  };

  const tileCache = new Map();
  const MAX_TILE_CACHE = 280;
  let redrawScheduled = false;

  function tr(key, vars) {
    return window.CMIP7_I18N ? window.CMIP7_I18N.t(key, vars) : key;
  }

  function trRegion(name) {
    return window.CMIP7_I18N ? window.CMIP7_I18N.translateRegionName(name) : name;
  }

  function trVarDesc(v) {
    return window.CMIP7_I18N ? window.CMIP7_I18N.translateVarDesc(v.rowKey, v.desc) : v.desc;
  }

  const state = {
    latMin: -56,
    latMax: 13,
    lonMin: -82,
    lonMax: -34,
    coordFormat: "signed", // "signed" (±180°) | "cardinal" (N/S/E/W) | "lon360" (0–360°)
    regionName: "South America",
    regionTrimmed: false,
    projection: "naturalEarth",
    basemap: "atlas", // "atlas" | "satellite"
    showBorders: true,
    showGrid: true,
    layersMenuOpen: false,
    codeMenuOpen: false,
    glossaryOpen: false,
    qsGoal: "heat",
    qsRole: "planner",
    qsTime: "late",
    previewView: "2d",
    previewScenario: "scen7-h",
    previewWindow: "late",
    previewMode: "window", // "window" (standard multi-decade avg) | "year" (single-year slider)
    previewYear: 2085,
    previewPlaying: false,
    previewSpeed: 1,
    previewSpin: false,
    previewZoom: 1,
    previewPanX: 0,
    previewPanY: 0,
    previewGlobeLon: -58,
    previewGlobeLat: -18,
    toolMode: "draw",
    zoom: 1,
    panX: 0,
    panY: 0,
    selectedVar: VARIABLES[0],
    codeTab: "python",
    hoverCountry: null,
    hoverCoords: null,
    interactMode: null,
    hasDragged: false,
    lastTap: null,
    dragStartScreen: null,
    dragStartGeo: null,
    dragStartBox: null,
    dragStartPan: null,
    surface: { hasLand: true, hasOcean: true, hasPolar: false, label: "Mixed (Land + Ocean)", countries: [] },
    liveItems: [],
    totalMatched: 0,
    nextLink: null,
    activeEndpoint: null,
    loadingMore: false,
    modelFilter: "all",
    freqFilter: "all",
    searchText: "",
    cart: {}, // id -> STAC feature
    expandedIds: {}, // id -> bool
    previewBbox: null // [lonMin, latMin, lonMax, latMax] of hovered STAC dataset
  };

  const canvas = document.getElementById("world-map");
  const ctx = canvas.getContext("2d");
  const BASE_W = 960;
  const BASE_H = 500;
  const PAD = 20;

  // --- URL Hash Persistence ---
  function getInitialTabFromUrl() {
    if (typeof location === "undefined") return "explorer";
    const rawHash = (location.hash || "").replace(/^#/, "").trim().toLowerCase();
    if (rawHash === "guides" || rawHash === "faq" || rawHash === "guidelines") return "guides";
    if (rawHash === "quickstart" || rawHash === "quick-start" || rawHash === "start") return "quickstart";
    if (rawHash === "preview" || rawHash === "warming" || rawHash === "climate-preview") return "preview";
    if (rawHash === "explorer") return "explorer";
    const hashTab = new URLSearchParams(rawHash).get("tab");
    const queryTab = new URLSearchParams(location.search || "").get("tab");
    const tab = (hashTab || queryTab || "").toLowerCase();
    if (tab === "guides" || tab === "faq" || tab === "guidelines") return "guides";
    if (tab === "quickstart" || tab === "quick-start" || tab === "start") return "quickstart";
    if (tab === "preview" || tab === "warming" || tab === "climate-preview") return "preview";
    return "explorer";
  }

  function loadStateFromHash() {
    if (typeof location === "undefined" || !location.hash || location.hash.length < 2) return;
    try {
      const params = new URLSearchParams(location.hash.slice(1));
      const bbox = params.get("bbox");
      if (bbox) {
        const parts = bbox.split(",").map(Number);
        if (parts.length === 4 && parts.every(n => !Number.isNaN(n))) {
          state.lonMin = Math.max(-180, Math.min(parts[0], parts[2]));
          state.latMin = Math.max(-90, Math.min(parts[1], parts[3]));
          state.lonMax = Math.min(180, Math.max(parts[0], parts[2]));
          state.latMax = Math.min(90, Math.max(parts[1], parts[3]));
          state.regionName = params.get("region") || "Shared Box";
        }
      }
      const varKey = params.get("var");
      if (varKey) {
        const found = VARIABLES.find(v => v.rowKey === varKey || v.branded === varKey);
        if (found) state.selectedVar = found;
      }
      const exp = params.get("exp");
      if (exp) {
        const expEl = document.getElementById("select-experiment");
        if (expEl && Array.from(expEl.options).some(o => o.value === exp)) expEl.value = exp;
      }
      const grid = params.get("grid");
      if (grid) {
        const gEl = document.getElementById("select-grid");
        if (gEl && Array.from(gEl.options).some(o => o.value === grid)) gEl.value = grid;
      }
      const proj = params.get("proj");
      if (proj === "equirect" || proj === "naturalEarth") {
        state.projection = proj;
      }
      const mapLayer = params.get("layer");
      if (mapLayer === "atlas" || RASTER_LAYERS[mapLayer]) {
        state.basemap = mapLayer;
      }
    } catch (_) {
      // Ignore malformed hashes
    }
  }

  // --- Projection Math ---
  function neForward(lonDeg, latDeg) {
    const lam = (lonDeg * Math.PI) / 180;
    const phi = (latDeg * Math.PI) / 180;
    const phi2 = phi * phi;
    const phi4 = phi2 * phi2;
    const x = lam * (A0 + phi2 * (A1 + phi2 * (A2 + phi4 * (A3 + phi2 * A4))));
    const y = phi * (B0 + phi2 * (B1 + phi4 * (B2 + phi2 * (B3 + phi2 * B4))));
    return [x / NE_MAX_X, y / NE_MAX_Y];
  }

  function neInverse(nx, ny) {
    const x = nx * NE_MAX_X;
    const y = Math.max(-1, Math.min(1, ny)) * NE_MAX_Y;
    let phi = y;
    for (let i = 0; i < 12; i++) {
      const phi2 = phi * phi;
      const phi4 = phi2 * phi2;
      const f = phi * (B0 + phi2 * (B1 + phi4 * (B2 + phi2 * (B3 + phi2 * B4)))) - y;
      const df = B0 + phi2 * (3 * B1 + phi4 * (7 * B2 + phi2 * (9 * B3 + 11 * phi2 * B4)));
      phi -= f / df;
      if (Math.abs(f) < 1e-10) break;
    }
    const phi2 = phi * phi;
    const phi4 = phi2 * phi2;
    const lam = x / (A0 + phi2 * (A1 + phi2 * (A2 + phi4 * (A3 + phi2 * A4))));
    return {
      lon: Math.max(-180, Math.min(180, (lam * 180) / Math.PI)),
      lat: Math.max(-90, Math.min(90, (phi * 180) / Math.PI))
    };
  }

  function projectToBase(lon, lat) {
    const usableW = BASE_W - PAD * 2;
    const usableH = BASE_H - PAD * 2;
    if (state.projection === "equirect") {
      return [
        PAD + ((lon + 180) / 360) * usableW,
        PAD + ((90 - lat) / 180) * usableH
      ];
    }
    const [nx, ny] = neForward(lon, lat);
    return [
      BASE_W / 2 + nx * (usableW / 2),
      BASE_H / 2 - ny * (usableH / 2)
    ];
  }

  function projectToScreen(lon, lat) {
    const [bx, by] = projectToBase(lon, lat);
    return [
      (bx - BASE_W / 2) * state.zoom + BASE_W / 2 + state.panX,
      (by - BASE_H / 2) * state.zoom + BASE_H / 2 + state.panY
    ];
  }

  function screenToGeo(sx, sy) {
    const bx = (sx - BASE_W / 2 - state.panX) / state.zoom + BASE_W / 2;
    const by = (sy - BASE_H / 2 - state.panY) / state.zoom + BASE_H / 2;
    const usableW = BASE_W - PAD * 2;
    const usableH = BASE_H - PAD * 2;
    if (state.projection === "equirect") {
      return {
        lon: Math.max(-180, Math.min(180, ((bx - PAD) / usableW) * 360 - 180)),
        lat: Math.max(-90, Math.min(90, 90 - ((by - PAD) / usableH) * 180))
      };
    }
    const nx = (bx - BASE_W / 2) / (usableW / 2);
    const ny = -(by - BASE_H / 2) / (usableH / 2);
    return neInverse(nx, ny);
  }

  // --- Geometry & Spatial Diagnostics ---
  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > lat) !== (yj > lat)) &&
        (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInCountry(lon, lat, country) {
    const [bMinX, bMinY, bMaxX, bMaxY] = country.b;
    if (lon < bMinX || lon > bMaxX || lat < bMinY || lat > bMaxY) return false;
    for (const poly of country.g) {
      if (pointInRing(lon, lat, poly[0])) {
        let inHole = false;
        for (let h = 1; h < poly.length; h++) {
          if (pointInRing(lon, lat, poly[h])) { inHole = true; break; }
        }
        if (!inHole) return true;
      }
    }
    return false;
  }

  function findCountryAt(lon, lat) {
    for (const c of WORLD.countries) {
      if (pointInCountry(lon, lat, c)) return c;
    }
    return null;
  }

  function boxesOverlap(aMinX, aMinY, aMaxX, aMaxY, bMinX, bMinY, bMaxX, bMaxY) {
    return aMinX <= bMaxX && aMaxX >= bMinX && aMinY <= bMaxY && aMaxY >= bMinY;
  }

  function formatAreaKm2(km2) {
    if (km2 >= 1e6) return (km2 / 1e6).toFixed(km2 >= 1e7 ? 1 : 2) + "M km²";
    if (km2 >= 1e4) return Math.round(km2 / 1e3) + "k km²";
    return Math.max(1, Math.round(km2)).toLocaleString("en-US") + " km²";
  }

  function analyzeSelectedArea() {
    const steps = 20;
    let landCount = 0;
    let oceanCount = 0;
    const hitCountries = new Set();

    for (let i = 0; i <= steps; i++) {
      const lat = state.latMin + ((state.latMax - state.latMin) * i) / steps;
      for (let j = 0; j <= steps; j++) {
        const lon = state.lonMin + ((state.lonMax - state.lonMin) * j) / steps;
        const hit = findCountryAt(lon, lat);
        if (hit) {
          landCount++;
          hitCountries.add(hit.n);
        } else {
          oceanCount++;
        }
      }
    }

    for (const c of WORLD.countries) {
      if (hitCountries.has(c.n)) continue;
      if (!boxesOverlap(state.lonMin, state.latMin, state.lonMax, state.latMax, c.b[0], c.b[1], c.b[2], c.b[3])) continue;
      outer: for (const poly of c.g) {
        for (const pt of poly[0]) {
          if (pt[0] >= state.lonMin && pt[0] <= state.lonMax && pt[1] >= state.latMin && pt[1] <= state.latMax) {
            hitCountries.add(c.n);
            landCount = Math.max(landCount, 1);
            break outer;
          }
        }
      }
    }

    const totalSamples = Math.max(1, landCount + oceanCount);
    const hasLand = landCount > 0;
    const hasOcean = oceanCount > 0;
    const hasPolar = Math.abs(state.latMax) >= 58 || Math.abs(state.latMin) >= 58;

    let landPct = Math.round((landCount / totalSamples) * 100);
    if (hasLand && landPct === 0) landPct = 1;
    if (hasOcean && landPct === 100) landPct = 99;
    const oceanPct = 100 - landPct;

    let label = tr("surfaceMixedShort");
    if (hasLand && !hasOcean) label = tr("surfaceLand");
    else if (!hasLand && hasOcean) label = tr("surfaceOcean");

    const countriesList = Array.from(hitCountries).sort();
    if (countriesList.length > 7 && countriesList.includes(state.regionName)) {
      const idx = countriesList.indexOf(state.regionName);
      countriesList.splice(idx, 1);
      countriesList.unshift(state.regionName);
    }
    state.surface = { hasLand, hasOcean, hasPolar, label, landPct, oceanPct, countries: countriesList };

    const toRad = Math.PI / 180;
    const latFrac = Math.abs(Math.sin(state.latMax * toRad) - Math.sin(state.latMin * toRad)) / 2;
    const lonFrac = Math.abs(state.lonMax - state.lonMin) / 360;
    const areaFrac = latFrac * lonFrac;
    const areaPct = Math.max(0.01, areaFrac * 100);
    const areaKm2 = areaFrac * 510072000;
    const gridCells = Math.max(1, Math.round(Math.abs(state.latMax - state.latMin) * Math.abs(state.lonMax - state.lonMin)));

    document.getElementById("diag-area-pct").textContent = areaPct.toFixed(1) + "%";
    const km2El = document.getElementById("diag-area-km2");
    if (km2El) km2El.textContent = `(${formatAreaKm2(areaKm2)})`;
    const cellsEl = document.getElementById("diag-grid-cells");
    if (cellsEl) cellsEl.textContent = "~" + gridCells.toLocaleString("en-US");

    const surfLeft = document.getElementById("diag-surface-left");
    const surfRight = document.getElementById("diag-surface-right");
    const approx = (landPct > 0 && landPct < 100) ? "~" : "";
    if (surfLeft) {
      surfLeft.innerHTML = `${tr("surfacePrefix")} <strong>${label}</strong> (${approx}${landPct}% ${tr("landWord")})`;
    }
    if (surfRight) {
      surfRight.textContent = `${approx}${oceanPct}% ${tr("oceanWord")}`;
    }
    const barLand = document.getElementById("bar-land");
    const barOcean = document.getElementById("bar-ocean");
    if (barLand) barLand.style.width = landPct + "%";
    if (barOcean) barOcean.style.width = oceanPct + "%";

    const regionLabelEl = document.getElementById("region-label");
    regionLabelEl.textContent = trRegion(state.regionName);
    regionLabelEl.title = state.regionTrimmed ? tr("primaryLandmassTooltip") : "";

    const countriesEl = document.getElementById("diag-countries");
    if (countriesList.length === 0) {
      countriesEl.textContent = tr("openOcean");
    } else if (countriesList.length <= 7) {
      countriesEl.textContent = countriesList.join(", ");
    } else {
      countriesEl.textContent = countriesList.slice(0, 7).join(", ") + ` (${tr("moreCount", { n: countriesList.length - 7 })})`;
    }

    const realmsEl = document.getElementById("diag-realms");
    const badges = [
      { key: "atmos", name: "atmos (u)", ok: true },
      { key: "land", name: "land (lnd)", ok: hasLand },
      { key: "ocean", name: "ocean (sea)", ok: hasOcean },
      { key: "ocnBgchem", name: "ocnBgchem (sea)", ok: hasOcean },
      { key: "seaIce", name: "seaIce", ok: hasOcean && hasPolar }
    ];
    realmsEl.innerHTML = badges.map(b =>
      `<span class="pill ${b.ok ? "" : "disabled"}" tabindex="0" data-gloss-term="${b.key}">${b.name}</span>`
    ).join("");

    const twoPathTitle = document.getElementById("two-path-title");
    if (twoPathTitle) twoPathTitle.textContent = tr("twoPathTitle", { pct: areaPct.toFixed(1) });
  }

  // --- Map Rendering ---
  function traceGlobeBoundary() {
    ctx.beginPath();
    if (state.projection === "equirect") {
      const [x1, y1] = projectToScreen(-180, 90);
      const [x2, y2] = projectToScreen(180, -90);
      ctx.rect(x1, y1, x2 - x1, y2 - y1);
      return;
    }
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const lat = 90 - (180 * i) / steps;
      const [x, y] = projectToScreen(180, lat);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = 0; i <= steps; i++) {
      const lon = 180 - (360 * i) / steps;
      const [x, y] = projectToScreen(lon, -90);
      ctx.lineTo(x, y);
    }
    for (let i = 0; i <= steps; i++) {
      const lat = -90 + (180 * i) / steps;
      const [x, y] = projectToScreen(-180, lat);
      ctx.lineTo(x, y);
    }
    for (let i = 0; i <= steps; i++) {
      const lon = -180 + (360 * i) / steps;
      const [x, y] = projectToScreen(lon, 90);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function traceBoxPerimeter(lonMin, latMin, lonMax, latMax) {
    const segs = 24;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const lon = lonMin + ((lonMax - lonMin) * i) / segs;
      const [x, y] = projectToScreen(lon, latMax);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = 1; i <= segs; i++) {
      const lat = latMax - ((latMax - latMin) * i) / segs;
      const [x, y] = projectToScreen(lonMax, lat);
      ctx.lineTo(x, y);
    }
    for (let i = 1; i <= segs; i++) {
      const lon = lonMax - ((lonMax - lonMin) * i) / segs;
      const [x, y] = projectToScreen(lon, latMin);
      ctx.lineTo(x, y);
    }
    for (let i = 1; i <= segs; i++) {
      const lat = latMin + ((latMax - latMin) * i) / segs;
      const [x, y] = projectToScreen(lonMin, lat);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function getBoxHandlePoints() {
    const midLon = (state.lonMin + state.lonMax) / 2;
    const midLat = (state.latMin + state.latMax) / 2;
    return [
      { id: "nw", pt: projectToScreen(state.lonMin, state.latMax), cursor: "nwse-resize" },
      { id: "n",  pt: projectToScreen(midLon, state.latMax),       cursor: "ns-resize" },
      { id: "ne", pt: projectToScreen(state.lonMax, state.latMax), cursor: "nesw-resize" },
      { id: "e",  pt: projectToScreen(state.lonMax, midLat),       cursor: "ew-resize" },
      { id: "se", pt: projectToScreen(state.lonMax, state.latMin), cursor: "nwse-resize" },
      { id: "s",  pt: projectToScreen(midLon, state.latMin),       cursor: "ns-resize" },
      { id: "sw", pt: projectToScreen(state.lonMin, state.latMin), cursor: "nesw-resize" },
      { id: "w",  pt: projectToScreen(state.lonMin, midLat),       cursor: "ew-resize" }
    ];
  }

  function drawRings(polys) {
    for (const poly of polys) {
      for (const ring of poly) {
        if (ring.length < 2) continue;
        const [x0, y0] = projectToScreen(ring[0][0], ring[0][1]);
        ctx.moveTo(x0, y0);
        for (let i = 1; i < ring.length; i++) {
          const [x, y] = projectToScreen(ring[i][0], ring[i][1]);
          ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
    }
  }

  function drawLines(lines) {
    for (const ln of lines) {
      if (ln.length < 2) continue;
      const [x0, y0] = projectToScreen(ln[0][0], ln[0][1]);
      ctx.moveTo(x0, y0);
      for (let i = 1; i < ln.length; i++) {
        const [x, y] = projectToScreen(ln[i][0], ln[i][1]);
        ctx.lineTo(x, y);
      }
    }
  }

  function scheduleRedraw() {
    if (redrawScheduled) return;
    redrawScheduled = true;
    requestAnimationFrame(() => {
      redrawScheduled = false;
      drawMap();
    });
  }

  function requestTile(layerId, z, r, c) {
    const key = `${layerId}/${z}/${r}/${c}`;
    let entry = tileCache.get(key);
    if (entry) {
      entry.lastUsed = performance.now();
      return entry;
    }
    if (tileCache.size >= MAX_TILE_CACHE) {
      let oldestKey = null;
      let oldestTime = Infinity;
      for (const [k, v] of tileCache.entries()) {
        if (v.lastUsed < oldestTime && !k.includes("/0/") && !k.includes("/1/")) {
          oldestTime = v.lastUsed;
          oldestKey = k;
        }
      }
      if (oldestKey) tileCache.delete(oldestKey);
    }
    const img = new Image();
    img.decoding = "async";
    entry = { img, loaded: false, error: false, lastUsed: performance.now() };
    tileCache.set(key, entry);
    img.onload = () => {
      entry.loaded = true;
      scheduleRedraw();
    };
    img.onerror = () => {
      entry.error = true;
    };
    img.src = `https://tiles.maps.eox.at/wmts/1.0.0/${layerId}/default/WGS84/${z}/${r}/${c}.jpg`;
    return entry;
  }

  function drawTileRegion(img, sx, sy, sw, sh, lonW, lonE, latS, latN) {
    if (state.projection === "equirect") {
      const [x1, y1] = projectToScreen(lonW, latN);
      const [x2, y2] = projectToScreen(lonE, latS);
      ctx.drawImage(img, sx, sy, sw, sh, x1 - 0.4, y1 - 0.4, (x2 - x1) + 0.8, (y2 - y1) + 0.8);
      return;
    }
    // Natural Earth is pseudocylindrical: parallels are horizontal and x scales linearly with lon per parallel
    const latSpan = latN - latS;
    const strips = Math.max(2, Math.min(6, Math.ceil(latSpan / 4)));
    for (let s = 0; s < strips; s++) {
      const f0 = s / strips;
      const f1 = (s + 1) / strips;
      const latTop = latN - latSpan * f0;
      const latBot = latN - latSpan * f1;
      const latMid = 0.5 * (latTop + latBot);
      const [, dyTop] = projectToScreen(0, latTop);
      const [, dyBot] = projectToScreen(0, latBot);
      if (dyBot < -2 || dyTop > BASE_H + 2) continue;
      const [dxLeft] = projectToScreen(lonW, latMid);
      const [dxRight] = projectToScreen(lonE, latMid);
      if (dxRight < -2 || dxLeft > BASE_W + 2) continue;
      const srcY = sy + sh * f0;
      const srcH = sh * (f1 - f0);
      ctx.drawImage(
        img,
        sx, srcY, sw, srcH,
        dxLeft - 0.45, dyTop - 0.45, (dxRight - dxLeft) + 0.9, (dyBot - dyTop) + 0.9
      );
    }
  }

  function isGeoRectVisible(lonW, lonE, latS, latN) {
    const [, yTop] = projectToScreen(0, latN);
    const [, yBot] = projectToScreen(0, latS);
    if (yBot < -4 || yTop > BASE_H + 4) return false;
    // Check widest latitude in [latS, latN] (closest to equator)
    const widestLat = (latS <= 0 && latN >= 0) ? 0 : (Math.abs(latS) < Math.abs(latN) ? latS : latN);
    const [xMin] = projectToScreen(lonW, widestLat);
    const [xMax] = projectToScreen(lonE, widestLat);
    return !(xMax < -4 || xMin > BASE_W + 4);
  }

  function drawRasterBasemap(layerId) {
    // Ensure global z=0 base tiles are warmed in cache for instant fallback
    requestTile(layerId, 0, 0, 0);
    requestTile(layerId, 0, 0, 1);

    // Downscale max tile level to z=4 (8192x4096) so max-zoom panning stays smooth at 60fps
    const effectivePx = BASE_W * state.zoom;
    const targetZ = Math.min(4, Math.max(2, Math.ceil(Math.log2(effectivePx / 960)) + 1));
    const cols = 1 << (targetZ + 1);
    const rows = 1 << targetZ;

    for (let r = 0; r < rows; r++) {
      const latN = 90 - (r / rows) * 180;
      const latS = 90 - ((r + 1) / rows) * 180;
      const [, yTop] = projectToScreen(0, latN);
      const [, yBot] = projectToScreen(0, latS);
      if (yBot < -4 || yTop > BASE_H + 4) continue;

      for (let c = 0; c < cols; c++) {
        const lonW = -180 + (c / cols) * 360;
        const lonE = -180 + ((c + 1) / cols) * 360;
        if (!isGeoRectVisible(lonW, lonE, latS, latN)) continue;

        const exact = requestTile(layerId, targetZ, r, c);
        if (exact.loaded) {
          drawTileRegion(exact.img, 0, 0, 256, 256, lonW, lonE, latS, latN);
          continue;
        }

        // Progressive ancestor tile fallback to prevent blank flashes while zooming
        for (let pz = targetZ - 1; pz >= 0; pz--) {
          const shift = targetZ - pz;
          const pr = r >> shift;
          const pc = c >> shift;
          const parentKey = `${layerId}/${pz}/${pr}/${pc}`;
          const parent = tileCache.get(parentKey) || (pz <= 1 ? requestTile(layerId, pz, pr, pc) : null);
          if (parent && parent.loaded) {
            const scale = 1 << shift;
            const subSize = 256 / scale;
            const sx = (c & (scale - 1)) * subSize;
            const sy = (r & (scale - 1)) * subSize;
            drawTileRegion(parent.img, sx, sy, subSize, subSize, lonW, lonE, latS, latN);
            break;
          }
        }
      }
    }
  }

  function updateMapAttribution() {
    const attribEl = document.getElementById("map-attrib");
    if (!attribEl) return;
    const raster = RASTER_LAYERS[state.basemap];
    attribEl.textContent = raster ? tr("attribSatellite") : tr("attribAtlas");
  }

  function drawMap() {
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== BASE_W * dpr || canvas.height !== BASE_H * dpr) {
      canvas.width = BASE_W * dpr;
      canvas.height = BASE_H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = state.interactMode === "pan" ? "low" : "medium";

    const isLight = document.documentElement.classList.contains("light");
    const rasterCfg = RASTER_LAYERS[state.basemap] || null;
    const isDarkImagery = state.basemap === "satellite";

    const outerBg = isLight ? "#dce5ef" : "#030b33";
    const oceanTop = isLight ? "#d4e8f7" : "#071a55";
    const oceanEq = isLight ? "#e7f3fc" : "#0f3a86";

    let gridColor = isLight ? "rgba(10, 36, 102, 0.09)" : "rgba(92, 230, 240, 0.14)";
    let specialLineColor = isLight ? "rgba(27, 156, 192, 0.30)" : "rgba(51, 214, 238, 0.28)";
    if (isDarkImagery) {
      gridColor = "rgba(255, 255, 255, 0.18)";
      specialLineColor = "rgba(92, 230, 240, 0.38)";
    }

    const landFill = isLight ? "#f0ede4" : "#162b52";
    const landHoverFill = rasterCfg
      ? "rgba(255, 255, 255, 0.14)"
      : (isLight ? "#e1dccf" : "#213f73");
    const borderColor = rasterCfg
      ? "rgba(248, 250, 252, 0.48)"
      : (isLight ? "#94a3b8" : "rgba(92, 230, 240, 0.34)");
    const coastColor = isDarkImagery ? "rgba(226, 232, 240, 0.55)" : (isLight ? "#64748b" : "#2aa7c9");
    const lakeFill = isLight ? "#cbe4f8" : "#071a55";

    const boxFill = isDarkImagery
      ? "rgba(255, 194, 26, 0.18)"
      : (isLight ? "rgba(20, 69, 154, 0.15)" : "rgba(255, 194, 26, 0.18)");
    const boxStroke = isDarkImagery ? "#ffc21a" : (isLight ? "#0a2466" : "#ffc21a");
    const labelColor = isDarkImagery ? "#f8fafc" : (isLight ? "#1e293b" : "#e2e8f0");
    const labelHalo = isDarkImagery ? "rgba(3, 11, 51, 0.85)" : (isLight ? "rgba(255, 255, 255, 0.84)" : "rgba(3, 11, 51, 0.84)");

    ctx.fillStyle = outerBg;
    ctx.fillRect(0, 0, BASE_W, BASE_H);

    ctx.save();
    traceGlobeBoundary();
    ctx.clip();

    const grad = ctx.createLinearGradient(0, 0, 0, BASE_H);
    grad.addColorStop(0, oceanTop);
    grad.addColorStop(0.5, oceanEq);
    grad.addColorStop(1, oceanTop);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, BASE_W, BASE_H);

    if (rasterCfg) {
      drawRasterBasemap(rasterCfg.id);
    }

    if (state.showGrid) {
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 0.9;
      for (let lon = -150; lon <= 150; lon += 30) {
        ctx.beginPath();
        for (let lat = -90; lat <= 90; lat += 5) {
          const [x, y] = projectToScreen(lon, lat);
          if (lat === -90) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 10) {
          const [x, y] = projectToScreen(lon, lat);
          if (lon === -180) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = specialLineColor;
      [0, 23.44, -23.44, 66.56, -66.56].forEach(lat => {
        ctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 10) {
          const [x, y] = projectToScreen(lon, lat);
          if (lon === -180) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      ctx.restore();
    }

    if (!rasterCfg) {
      ctx.fillStyle = landFill;
      ctx.strokeStyle = state.showBorders ? borderColor : coastColor;
      ctx.lineWidth = state.showBorders ? 0.65 : 0.45;
      for (const c of WORLD.countries) {
        if (state.zoom > 1.05 && !isGeoRectVisible(c.b[0], c.b[2], c.b[1], c.b[3])) continue;
        ctx.beginPath();
        drawRings(c.g);
        ctx.fill("evenodd");
        if (state.showBorders) ctx.stroke();
      }
    } else if (state.showBorders) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 0.75;
      for (const c of WORLD.countries) {
        if (state.zoom > 1.05 && !isGeoRectVisible(c.b[0], c.b[2], c.b[1], c.b[3])) continue;
        ctx.beginPath();
        drawRings(c.g);
        ctx.stroke();
      }
    }

    if (!rasterCfg && WORLD.lakes && WORLD.lakes.length) {
      ctx.fillStyle = lakeFill;
      ctx.strokeStyle = coastColor;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      drawRings(WORLD.lakes);
      ctx.fill("evenodd");
      ctx.stroke();
    }

    if (state.hoverCountry) {
      ctx.save();
      ctx.fillStyle = landHoverFill;
      ctx.strokeStyle = isDarkImagery ? "#fbbf24" : boxStroke;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      drawRings(state.hoverCountry.g);
      ctx.fill("evenodd");
      ctx.stroke();
      ctx.restore();
    }

    // Country labels when zoomed in
    if (state.showBorders && state.zoom >= 1.75) {
      ctx.save();
      ctx.font = "600 11.5px 'Plus Jakarta Sans', -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = labelHalo;
      ctx.fillStyle = labelColor;
      const minArea = state.zoom >= 3.2 ? 2.5 : 11;
      for (const c of WORLD.countries) {
        const areaApprox = (c.b[2] - c.b[0]) * (c.b[3] - c.b[1]);
        if (areaApprox < minArea) continue;
        const [cx, cy] = projectToScreen((c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2);
        if (cx >= 12 && cx <= BASE_W - 12 && cy >= 12 && cy <= BASE_H - 12) {
          ctx.strokeText(c.n, cx, cy);
          ctx.fillText(c.n, cx, cy);
        }
      }
      ctx.restore();
    }

    // Hovered STAC dataset footprint preview
    if (state.previewBbox) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      traceBoxPerimeter(state.previewBbox[0], state.previewBbox[1], state.previewBbox[2], state.previewBbox[3]);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 1.9;
      ctx.stroke();
      ctx.restore();
    }

    // User Selection Bounding Box (with subtle outer contrast casing on imagery)
    ctx.save();
    traceBoxPerimeter(state.lonMin, state.latMin, state.lonMax, state.latMax);
    ctx.fillStyle = boxFill;
    ctx.fill();
    if (rasterCfg) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.65)";
      ctx.lineWidth = 3.8;
      ctx.stroke();
    }
    ctx.strokeStyle = boxStroke;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // End globe clip

    ctx.save();
    traceGlobeBoundary();
    ctx.strokeStyle = isLight ? "#94a3b8" : "#475569";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();

    const handles = getBoxHandlePoints();
    for (const h of handles) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = boxStroke;
      ctx.lineWidth = 2;
      ctx.fillRect(h.pt[0] - 4.25, h.pt[1] - 4.25, 8.5, 8.5);
      ctx.strokeRect(h.pt[0] - 4.25, h.pt[1] - 4.25, 8.5, 8.5);
    }

    const [cx, cy] = projectToScreen((state.lonMin + state.lonMax) / 2, state.latMax);
    const dLat = Math.round((state.latMax - state.latMin) * 10) / 10;
    const dLon = Math.round((state.lonMax - state.lonMin) * 10) / 10;
    const dimText = `${dLat}° × ${dLon}°`;
    ctx.font = "600 11.5px 'IBM Plex Mono', ui-monospace, monospace";
    const tw = ctx.measureText(dimText).width + 12;
    const bx = Math.max(8, Math.min(BASE_W - tw - 8, cx - tw / 2));
    const by = Math.max(6, cy - 24);
    ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
    ctx.fillRect(bx, by, tw, 20);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(dimText, bx + 6, by + 14);

    if (state.zoom <= 1.15) {
      ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillStyle = isLight ? "#475569" : "#94a3b8";
      [-60, 0, 60].forEach(lat => {
        const [lx, ly] = projectToScreen(-180, lat);
        const txt = lat === 0 ? "0°" : (lat > 0 ? `${lat}°N` : `${Math.abs(lat)}°S`);
        ctx.fillText(txt, Math.max(4, lx - 34), ly + 4);
      });
    }
  }

  // --- Pointer / Zoom / Box Interactions ---
  function getBasePointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * BASE_W,
      y: ((e.clientY - rect.top) / rect.height) * BASE_H
    };
  }

  function findHandleAt(px, py) {
    for (const h of getBoxHandlePoints()) {
      if (Math.abs(px - h.pt[0]) <= 8 && Math.abs(py - h.pt[1]) <= 8) return h;
    }
    return null;
  }

  function isInsideBox(geo) {
    return geo.lon >= state.lonMin && geo.lon <= state.lonMax && geo.lat >= state.latMin && geo.lat <= state.latMax;
  }

  function snapHalf(val) { return Math.round(val * 2) / 2; }
  function floorHalf(val) { return Math.floor(val * 2) / 2; }
  function ceilHalf(val) { return Math.ceil(val * 2) / 2; }

  function getPrimaryCountryBounds(country) {
    const b = country.b;
    if (!country.g || !country.g.length) return b;
    const rawSpan = b[2] - b[0];
    if (rawSpan <= 100) return b;

    const polys = country.g.map(poly => {
      let minX = 180, maxX = -180, minY = 90, maxY = -90;
      for (const pt of poly[0]) {
        if (pt[0] < minX) minX = pt[0];
        if (pt[0] > maxX) maxX = pt[0];
        if (pt[1] < minY) minY = pt[1];
        if (pt[1] > maxY) maxY = pt[1];
      }
      const midLat = ((minY + maxY) / 2) * (Math.PI / 180);
      const area = (maxX - minX) * (maxY - minY) * Math.max(0.05, Math.cos(midLat));
      return { minX, maxX, minY, maxY, area };
    });
    polys.sort((a, c) => c.area - a.area);
    const main = polys[0];
    const isAntimeridian = rawSpan > 180;
    const isOverseasSpread = rawSpan > 100 && (main.maxX - main.minX) < 30;
    if (!isAntimeridian && !isOverseasSpread) return b;

    let minX = main.minX, maxX = main.maxX, minY = main.minY, maxY = main.maxY;
    for (const p of polys) {
      const cx = (p.minX + p.maxX) / 2;
      const cy = (p.minY + p.maxY) / 2;
      if (cx >= main.minX - 6 && cx <= main.maxX + 6 && cy >= main.minY - 6 && cy <= main.maxY + 6) {
        if (p.minX < minX) minX = p.minX;
        if (p.maxX > maxX) maxX = p.maxX;
        if (p.minY < minY) minY = p.minY;
        if (p.maxY > maxY) maxY = p.maxY;
      }
    }
    return [minX, minY, maxX, maxY];
  }

  function selectCountryBounds(country) {
    if (!country || !country.b) return;
    const b = getPrimaryCountryBounds(country);
    const trimmed = b !== country.b;
    const latMin = Math.max(-90, floorHalf(b[1]));
    let latMax = Math.min(90, ceilHalf(b[3]));
    const lonMin = Math.max(-180, floorHalf(b[0]));
    let lonMax = Math.min(180, ceilHalf(b[2]));
    if (latMax <= latMin) latMax = Math.min(90, latMin + 0.5);
    if (lonMax <= lonMin) lonMax = Math.min(180, lonMin + 0.5);
    applyPreset(country.n, latMin, latMax, lonMin, lonMax, trimmed);
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pos = getBasePointerPos(e);
    const geo = screenToGeo(pos.x, pos.y);
    canvas.setPointerCapture(e.pointerId);
    state.dragStartScreen = pos;
    state.hasDragged = false;

    if (e.button === 1 || e.shiftKey || state.toolMode === "pan") {
      state.interactMode = "pan";
      state.dragStartPan = { x: state.panX, y: state.panY };
      canvas.style.cursor = "grabbing";
      return;
    }

    const handle = findHandleAt(pos.x, pos.y);
    if (handle) {
      state.interactMode = "resize-" + handle.id;
      state.dragStartBox = { latMin: state.latMin, latMax: state.latMax, lonMin: state.lonMin, lonMax: state.lonMax };
      return;
    }

    if (isInsideBox(geo) && !(state.latMin === -90 && state.latMax === 90 && state.lonMin === -180 && state.lonMax === 180)) {
      state.interactMode = "move";
      state.dragStartGeo = geo;
      state.dragStartBox = { latMin: state.latMin, latMax: state.latMax, lonMin: state.lonMin, lonMax: state.lonMax };
      canvas.style.cursor = "move";
      return;
    }

    state.interactMode = "draw";
    state.dragStartGeo = geo;
  });

  canvas.addEventListener("pointermove", (e) => {
    const pos = getBasePointerPos(e);
    const geo = screenToGeo(pos.x, pos.y);
    state.hoverCoords = geo;

    if (!state.interactMode) {
      const country = findCountryAt(geo.lon, geo.lat);
      const changed = (country && country.n) !== (state.hoverCountry && state.hoverCountry.n);
      state.hoverCountry = country;

      const hud = document.getElementById("map-hud");
      hud.textContent = `Lat: ${geo.lat.toFixed(1)}°, Lon: ${geo.lon.toFixed(1)}°` + (country ? ` · ${country.n} (${tr("hudDoubleClick")})` : ` · ${tr("hudOcean")}`);

      const handle = findHandleAt(pos.x, pos.y);
      if (state.toolMode === "pan" || e.shiftKey) canvas.style.cursor = "grab";
      else if (handle) canvas.style.cursor = handle.cursor;
      else if (isInsideBox(geo) && !(state.latMin === -90 && state.latMax === 90 && state.lonMin === -180 && state.lonMax === 180)) canvas.style.cursor = "move";
      else canvas.style.cursor = "crosshair";

      if (changed) scheduleRedraw();
      return;
    }

    if (!state.hasDragged) {
      const dragThreshold = e.pointerType === "touch" ? 6 : 4;
      if (Math.hypot(pos.x - state.dragStartScreen.x, pos.y - state.dragStartScreen.y) < dragThreshold) {
        return;
      }
      state.hasDragged = true;
    }

    if (state.interactMode === "pan") {
      state.panX = state.dragStartPan.x + (pos.x - state.dragStartScreen.x);
      state.panY = state.dragStartPan.y + (pos.y - state.dragStartScreen.y);
      scheduleRedraw();
      return;
    }

    if (state.interactMode === "draw") {
      state.latMin = snapHalf(Math.min(state.dragStartGeo.lat, geo.lat));
      state.latMax = snapHalf(Math.max(state.dragStartGeo.lat, geo.lat));
      state.lonMin = snapHalf(Math.min(state.dragStartGeo.lon, geo.lon));
      state.lonMax = snapHalf(Math.max(state.dragStartGeo.lon, geo.lon));
      if (state.latMax - state.latMin < 0.5) state.latMax = Math.min(90, state.latMin + 1);
      if (state.lonMax - state.lonMin < 0.5) state.lonMax = Math.min(180, state.lonMin + 1);
      state.regionName = "Custom Box";
    } else if (state.interactMode === "move") {
      const dLon = snapHalf(geo.lon - state.dragStartGeo.lon);
      const dLat = snapHalf(geo.lat - state.dragStartGeo.lat);
      const w = state.dragStartBox.lonMax - state.dragStartBox.lonMin;
      const h = state.dragStartBox.latMax - state.dragStartBox.latMin;
      let newLonMin = Math.max(-180, Math.min(180 - w, state.dragStartBox.lonMin + dLon));
      let newLatMin = Math.max(-90, Math.min(90 - h, state.dragStartBox.latMin + dLat));
      state.lonMin = snapHalf(newLonMin);
      state.lonMax = snapHalf(newLonMin + w);
      state.latMin = snapHalf(newLatMin);
      state.latMax = snapHalf(newLatMin + h);
      state.regionName = "Custom Box";
    } else if (state.interactMode.startsWith("resize-")) {
      const edge = state.interactMode.replace("resize-", "");
      const b = state.dragStartBox;
      let laMin = b.latMin, laMax = b.latMax, loMin = b.lonMin, loMax = b.lonMax;
      if (edge.includes("n")) laMax = Math.max(laMin + 0.5, snapHalf(geo.lat));
      if (edge.includes("s")) laMin = Math.min(laMax - 0.5, snapHalf(geo.lat));
      if (edge.includes("e")) loMax = Math.max(loMin + 0.5, snapHalf(geo.lon));
      if (edge.includes("w")) loMin = Math.min(loMax - 0.5, snapHalf(geo.lon));
      state.latMin = Math.max(-90, laMin);
      state.latMax = Math.min(90, laMax);
      state.lonMin = Math.max(-180, loMin);
      state.lonMax = Math.min(180, loMax);
      state.regionName = "Custom Box";
    }

    syncInputs();
    refreshAll();
  });

  canvas.addEventListener("pointerup", (e) => {
    const mode = state.interactMode;
    const didDrag = state.hasDragged;
    state.interactMode = null;
    state.hasDragged = false;
    canvas.style.cursor = state.toolMode === "pan" ? "grab" : "crosshair";

    if (!didDrag && (e.pointerType !== "mouse" || e.button === 0)) {
      const pos = getBasePointerPos(e);
      const now = performance.now();
      const isDoubleTap = state.lastTap &&
        (now - state.lastTap.time) <= 400 &&
        Math.hypot(pos.x - state.lastTap.x, pos.y - state.lastTap.y) <= 26;
      if (isDoubleTap) {
        state.lastTap = null;
        const geo = screenToGeo(pos.x, pos.y);
        const country = findCountryAt(geo.lon, geo.lat);
        if (country) selectCountryBounds(country);
      } else {
        state.lastTap = { time: now, x: pos.x, y: pos.y };
      }
      return;
    }

    state.lastTap = null;
    if (mode === "pan") scheduleRedraw();
    if (didDrag && mode && mode !== "pan") maybeAutoQuery();
  });

  canvas.addEventListener("pointercancel", () => {
    state.interactMode = null;
    state.hasDragged = false;
    canvas.style.cursor = state.toolMode === "pan" ? "grab" : "crosshair";
  });

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
    zoomAt(factor, getBasePointerPos(e));
  }, { passive: false });

  function zoomAt(factor, pos) {
    const newZoom = Math.max(1, Math.min(8, state.zoom * factor));
    if (newZoom === state.zoom) return;
    const scale = newZoom / state.zoom;
    state.panX = pos.x - BASE_W / 2 - (pos.x - BASE_W / 2 - state.panX) * scale;
    state.panY = pos.y - BASE_H / 2 - (pos.y - BASE_H / 2 - state.panY) * scale;
    state.zoom = newZoom;
    if (state.zoom === 1) { state.panX = 0; state.panY = 0; }
    scheduleRedraw();
  }

  function zoomStep(delta) { zoomAt(delta > 0 ? 1.35 : 1 / 1.35, { x: BASE_W / 2, y: BASE_H / 2 }); }
  function resetView() { state.zoom = 1; state.panX = 0; state.panY = 0; drawMap(); }

  function setProjection(proj) {
    state.projection = proj;
    document.getElementById("proj-ne").classList.toggle("active", proj === "naturalEarth");
    document.getElementById("proj-eq").classList.toggle("active", proj === "equirect");
    drawMap();
  }

  function setToolMode(mode) {
    state.toolMode = mode;
    document.getElementById("tool-draw").classList.toggle("active", mode === "draw");
    document.getElementById("tool-pan").classList.toggle("active", mode === "pan");
    canvas.style.cursor = mode === "pan" ? "grab" : "crosshair";
  }

  // --- Controls & Code Generation ---
  function parseCoordInput(raw, axis) {
    if (raw === null || raw === undefined) return NaN;
    const s = String(raw).trim().replace(/,/g, ".").replace(/[\u2212\u2013\u2014]/g, "-");
    if (!s) return NaN;
    const re = /^([+-]?)\s*([NSEWOL])?\s*(\d+(?:\.\d+)?)\s*(?:[°d]\s*(?:(\d+(?:\.\d+)?)\s*(?:['’m]\s*(?:(\d+(?:\.\d+)?)\s*(?:["”s])?)?)?)?)?\s*([NSEWOL])?$/i;
    const m = s.match(re);
    if (!m) return NaN;
    const signStr = m[1];
    const leadDir = (m[2] || "").toUpperCase();
    const trailDir = (m[6] || "").toUpperCase();
    if (leadDir && trailDir) return NaN;
    const dir = leadDir || trailDir;
    const deg = parseFloat(m[3]);
    const min = m[4] ? parseFloat(m[4]) : 0;
    const sec = m[5] ? parseFloat(m[5]) : 0;
    if (Number.isNaN(deg) || Number.isNaN(min) || Number.isNaN(sec)) return NaN;
    const mag = deg + min / 60 + sec / 3600;
    if (axis === "lat") {
      if (dir && dir !== "N" && dir !== "S") return NaN;
      const val = dir === "S" ? -mag : (dir === "N" ? mag : (signStr === "-" ? -mag : mag));
      return Math.max(-90, Math.min(90, Math.round(val * 1000) / 1000));
    }
    if (dir && dir !== "E" && dir !== "W" && dir !== "O" && dir !== "L") return NaN;
    const isWest = dir === "W" || dir === "O";
    const isEast = dir === "E" || dir === "L";
    const val = isWest ? -Math.min(180, mag) : (isEast ? mag : (signStr === "-" ? -mag : mag));
    return Math.max(-180, Math.min(360, Math.round(val * 1000) / 1000));
  }

  function toLon360Pair(lonMin, lonMax) {
    if (lonMin <= -179.999 && lonMax >= 179.999) return [0, 360];
    const w = lonMin < 0 ? lonMin + 360 : lonMin;
    const e = lonMax < 0 ? lonMax + 360 : (lonMax === 0 && lonMin < 0 ? 360 : lonMax);
    return [Math.round(w * 1000) / 1000, Math.round(e * 1000) / 1000];
  }

  function formatCoordDisplay(val, axis, fmt) {
    const clean = Math.round(val * 1000) / 1000;
    if (fmt === "cardinal") {
      if (clean === 0) return "0°";
      const hemi = axis === "lat" ? (clean < 0 ? "S" : "N") : (clean < 0 ? "W" : "E");
      return `${Math.abs(clean)}°${hemi}`;
    }
    return String(clean);
  }

  function setCoordFormat(fmt) {
    state.coordFormat = (fmt === "cardinal" || fmt === "lon360") ? fmt : "signed";
    try { localStorage.setItem("cmip7_coord_format", state.coordFormat); } catch (_) {}
    syncInputs();
    renderPreviewPanel();
  }

  function syncInputs() {
    const fmt = state.coordFormat || "signed";
    const [dispLonMin, dispLonMax] = fmt === "lon360"
      ? toLon360Pair(state.lonMin, state.lonMax)
      : [state.lonMin, state.lonMax];
    document.getElementById("input-lat-min").value = formatCoordDisplay(state.latMin, "lat", fmt);
    document.getElementById("input-lat-max").value = formatCoordDisplay(state.latMax, "lat", fmt);
    document.getElementById("input-lon-min").value = formatCoordDisplay(dispLonMin, "lon", fmt === "lon360" ? "signed" : fmt);
    document.getElementById("input-lon-max").value = formatCoordDisplay(dispLonMax, "lon", fmt === "lon360" ? "signed" : fmt);
    document.getElementById("coord-fmt-signed")?.classList.toggle("active", fmt === "signed");
    document.getElementById("coord-fmt-cardinal")?.classList.toggle("active", fmt === "cardinal");
    document.getElementById("coord-fmt-lon360")?.classList.toggle("active", fmt === "lon360");
  }

  function normalizeLonPair(rawMin, rawMax) {
    const a = Math.max(-180, Math.min(360, rawMin));
    const b = Math.max(-180, Math.min(360, rawMax));
    if ((a === 0 && b === 360) || (a === 360 && b === 0) || (a === -180 && b === 180) || (a === 180 && b === -180)) {
      return [-180, 180];
    }
    let n1 = a > 180 ? a - 360 : a;
    let n2 = b > 180 ? b - 360 : b;
    if (a === 180 && b > 180) n1 = -180;
    if (b === 180 && a > 180) n2 = -180;
    const lo = Math.max(-180, Math.min(180, Math.min(n1, n2)));
    const hi = Math.max(-180, Math.min(180, Math.max(n1, n2)));
    return [lo, hi === lo ? Math.min(180, lo + 0.5) : hi];
  }

  function onManualCoordChange() {
    const la1 = parseCoordInput(document.getElementById("input-lat-min").value, "lat");
    const la2 = parseCoordInput(document.getElementById("input-lat-max").value, "lat");
    const lo1 = parseCoordInput(document.getElementById("input-lon-min").value, "lon");
    const lo2 = parseCoordInput(document.getElementById("input-lon-max").value, "lon");
    if (Number.isNaN(la1) || Number.isNaN(la2) || Number.isNaN(lo1) || Number.isNaN(lo2)) {
      syncInputs();
      return;
    }
    state.latMin = Math.max(-90, Math.min(90, Math.min(la1, la2)));
    state.latMax = Math.max(-90, Math.min(90, Math.max(la1, la2)));
    const [normLonMin, normLonMax] = normalizeLonPair(lo1, lo2);
    state.lonMin = normLonMin;
    state.lonMax = normLonMax;
    state.regionName = "Custom Box";
    state.regionTrimmed = false;
    syncInputs();
    refreshAll();
    maybeAutoQuery();
  }

  const COUNTRY_ALIASES = {
    "brasil": "Brazil",
    "espanha": "Spain",
    "espana": "Spain",
    "estados unidos": "United States of America",
    "eua": "United States of America",
    "eeuu": "United States of America",
    "usa": "United States of America",
    "us": "United States of America",
    "uk": "United Kingdom",
    "reino unido": "United Kingdom",
    "alemanha": "Germany",
    "alemania": "Germany",
    "franca": "France",
    "francia": "France",
    "italia": "Italy",
    "japao": "Japan",
    "japon": "Japan",
    "russia": "Russia",
    "rusia": "Russia",
    "africa do sul": "South Africa",
    "sudafrica": "South Africa",
    "nova zelandia": "New Zealand",
    "nueva zelanda": "New Zealand",
    "coreia do sul": "South Korea",
    "corea del sur": "South Korea",
    "suica": "Switzerland",
    "suiza": "Switzerland",
    "suecia": "Sweden",
    "noruega": "Norway",
    "grecia": "Greece",
    "egito": "Egypt",
    "egipto": "Egypt",
    "marrocos": "Morocco",
    "marruecos": "Morocco",
    "turquia": "Turkey",
    "polonia": "Poland",
    "holanda": "Netherlands",
    "paises baixos": "Netherlands",
    "paises bajos": "Netherlands",
    "belgica": "Belgium",
    "dinamarca": "Denmark",
    "finlandia": "Finland",
    "irlanda": "Ireland",
    "islandia": "Iceland",
    "hungria": "Hungary",
    "romenia": "Romania",
    "rumania": "Romania",
    "ucrania": "Ukraine",
    "arabia saudita": "Saudi Arabia",
    "emirados arabes": "United Arab Emirates",
    "filipinas": "Philippines",
    "tailandia": "Thailand",
    "malasia": "Malaysia",
    "cingapura": "Singapore",
    "singapur": "Singapore",
    "camboja": "Cambodia",
    "camboya": "Cambodia",
    "argelia": "Algeria",
    "etiopia": "Ethiopia",
    "quenia": "Kenya",
    "kenia": "Kenya",
    "nigeria": "Nigeria",
    "gana": "Ghana",
    "camaroes": "Cameroon",
    "camerun": "Cameroon",
    "mocambique": "Mozambique",
    "paraguai": "Paraguay",
    "uruguai": "Uruguay",
    "equador": "Ecuador",
    "bolivia": "Bolivia",
    "peru": "Peru",
    "mexico": "Mexico",
    "canada": "Canada",
    "groenlandia": "Greenland",
    "groelandia": "Greenland"
  };

  let countryMatches = [];
  let countryActiveIdx = -1;

  function normalizeSearchText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function closeCountrySearch() {
    const box = document.getElementById("country-search-results");
    if (box) box.classList.add("hidden");
    countryActiveIdx = -1;
  }

  function onCountrySearchInput(rawVal) {
    const box = document.getElementById("country-search-results");
    if (!box) return;
    const q = normalizeSearchText(rawVal);
    if (!q) {
      box.classList.add("hidden");
      countryMatches = [];
      countryActiveIdx = -1;
      return;
    }

    const aliasTarget = COUNTRY_ALIASES[q] ? normalizeSearchText(COUNTRY_ALIASES[q]) : null;
    const scored = [];
    for (const c of WORLD.countries) {
      const normName = normalizeSearchText(c.n);
      const normIso = normalizeSearchText(c.i);
      let score = 0;
      if (aliasTarget && normName === aliasTarget) score = 100;
      else if (normName === q || normIso === q) score = 95;
      else if (normName.startsWith(q)) score = 80;
      else if (aliasTarget && normName.includes(aliasTarget)) score = 70;
      else if (normName.includes(q)) score = 50;
      if (score > 0) scored.push({ c, score });
    }
    scored.sort((a, b) => b.score - a.score || a.c.n.localeCompare(b.c.n));
    countryMatches = scored.slice(0, 8).map(x => x.c);
    countryActiveIdx = countryMatches.length ? 0 : -1;

    if (!countryMatches.length) {
      box.innerHTML = `<div class="country-search-item" style="cursor:default;color:var(--fg-muted);">${tr("noCountryMatch")}</div>`;
      box.classList.remove("hidden");
      return;
    }

    box.innerHTML = countryMatches.map((c, idx) => `
      <button type="button" class="country-search-item${idx === countryActiveIdx ? " active" : ""}" role="option" onmousedown="event.preventDefault(); pickSearchedCountry(${idx})">
        <span>${c.n}</span>
        <span class="country-search-cont">${c.c || ""}</span>
      </button>
    `).join("");
    box.classList.remove("hidden");
  }

  function onCountrySearchKeydown(e) {
    const box = document.getElementById("country-search-results");
    if (!box || box.classList.contains("hidden")) {
      if (e.key === "Enter" && e.target.value.trim()) {
        onCountrySearchInput(e.target.value);
        if (countryMatches.length) pickSearchedCountry(0);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!countryMatches.length) return;
      countryActiveIdx = (countryActiveIdx + 1) % countryMatches.length;
      updateCountrySearchHighlight();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!countryMatches.length) return;
      countryActiveIdx = (countryActiveIdx - 1 + countryMatches.length) % countryMatches.length;
      updateCountrySearchHighlight();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (countryMatches.length) pickSearchedCountry(Math.max(0, countryActiveIdx));
    } else if (e.key === "Escape") {
      closeCountrySearch();
    }
  }

  function updateCountrySearchHighlight() {
    const box = document.getElementById("country-search-results");
    if (!box) return;
    box.querySelectorAll(".country-search-item").forEach((el, idx) => {
      el.classList.toggle("active", idx === countryActiveIdx);
    });
  }

  function pickSearchedCountry(idx) {
    const c = countryMatches[idx];
    if (!c) return;
    selectCountryBounds(c);
    const input = document.getElementById("country-search-input");
    if (input) {
      input.value = "";
      input.blur();
    }
    closeCountrySearch();
  }

  function applyPreset(name, latMin, latMax, lonMin, lonMax, trimmed) {
    state.regionName = name;
    state.regionTrimmed = !!trimmed;
    state.latMin = latMin; state.latMax = latMax;
    state.lonMin = lonMin; state.lonMax = lonMax;
    syncInputs();
    refreshAll();
    maybeAutoQuery();
  }

  function resetGlobal() { applyPreset("Global", -90, 90, -180, 180); }

  function isVarEligible(v) {
    if (v.domain === "seaIce") return (state.surface.hasOcean && state.surface.hasPolar) ? { ok: true, msg: tr("eligPolarOk") } : { ok: false, msg: tr("eligPolarNo") };
    if (v.mask === "lnd") return state.surface.hasLand ? { ok: true, msg: tr("eligLandOk") } : { ok: false, msg: tr("eligLandNo") };
    if (v.mask === "sea") return state.surface.hasOcean ? { ok: true, msg: tr("eligOceanOk") } : { ok: false, msg: tr("eligOceanNo") };
    return { ok: true, msg: tr("eligOk") };
  }

  function renderVariablesTable() {
    const domainFilter = document.getElementById("filter-domain").value;
    const tbody = document.getElementById("variables-tbody");
    const filtered = VARIABLES.filter(v => domainFilter === "all" || v.domain === domainFilter);

    tbody.innerHTML = filtered.map(v => {
      const elig = isVarEligible(v);
      const isSelected = state.selectedVar.rowKey === v.rowKey;
      const freqHtml = v.freq.split(", ").map(f =>
        `<span class="table-gloss-term" tabindex="0" data-gloss-term="${f}">${f}</span>`
      ).join(", ");
      return `
        <tr onclick="selectVariable('${v.rowKey}')" class="${isSelected ? "selected" : ""}">
          <td class="mono"><strong>${v.id}</strong></td>
          <td class="mono"><span class="table-gloss-term" tabindex="0" data-gloss-term="${v.branded}">${v.branded}</span></td>
          <td>${trVarDesc(v)}</td>
          <td class="muted"><span class="table-gloss-term" tabindex="0" data-gloss-term="${v.domain}">${v.domain}</span> (${v.mask})</td>
          <td class="muted">${freqHtml}</td>
          <td class="mono muted">${v.cmip6}</td>
          <td class="${elig.ok ? "ok-text" : "warn-text"}">${elig.ok ? "✓ " : "⚠ "}${elig.msg}</td>
        </tr>
      `;
    }).join("");
  }

  function selectVariable(rowKey) {
    const found = VARIABLES.find(v => v.rowKey === rowKey);
    if (found) {
      state.selectedVar = found;
      renderVariablesTable();
      updateGeneratedCode();
      maybeAutoQuery();
    }
  }

  function onFilterChanged() {
    updateGeneratedCode();
    maybeAutoQuery();
  }

  function buildPythonCode(sourceIds) {
    const v = state.selectedVar;
    const exp = document.getElementById("select-experiment").value;
    const grid = document.getElementById("select-grid").value;
    const tStart = document.getElementById("input-time-start").value;
    const tEnd = document.getElementById("input-time-end").value;

    const gridLinePy = grid === "any" ? "" : `\n    grid_label="${grid}",`;
    const sourceLinePy = sourceIds && sourceIds.length
      ? `\n    source_id=${JSON.stringify(sourceIds)},`
      : "";

    const slug = state.regionName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    return `# Requires: pip install intake-esgf xarray netcdf4 cftime
import intake_esgf
import xarray as xr

# 1. Search ESGF-NG STAC catalog for CMIP7
cat = intake_esgf.ESGFCatalog().search(
    project="CMIP7",
    experiment_id="${exp}",
    variable_id="${v.id}",
    variable_branded_name="${v.branded}",${gridLinePy}${sourceLinePy}
)
print(cat)
if len(cat.df) == 0:
    raise SystemExit("No matching CMIP7 datasets found for these filters.")

# 2. Open first matching dataset (remove the .iloc[:1] line to download all matches)
cat.df = cat.df.iloc[:1]
datasets = cat.to_dataset_dict()
ds = next(iter(datasets.values()))

# 3. Auto-detect lat/lon coords, normalize 0..360 -> -180..180, and subset (${state.regionName})
lat_name = next((c for c in ("lat", "latitude", "nav_lat") if c in ds.coords), None)
lon_name = next((c for c in ("lon", "longitude", "nav_lon") if c in ds.coords), None)
if lat_name is None or lon_name is None:
    raise KeyError(f"Could not find lat/lon coordinates in {list(ds.coords)}")

if float(ds[lon_name].max()) > 180:
    ds = ds.assign_coords({lon_name: ((ds[lon_name] + 180) % 360) - 180})
    if ds[lon_name].ndim == 1:
        ds = ds.sortby(lon_name)

if ds[lat_name].ndim == 1 and ds[lon_name].ndim == 1:
    # 1D rectilinear grid (handles both ascending and descending latitude)
    lat_vals = ds[lat_name].values
    lat_slice = slice(${state.latMin}, ${state.latMax}) if lat_vals[0] <= lat_vals[-1] else slice(${state.latMax}, ${state.latMin})
    subset = ds.sel({lat_name: lat_slice, lon_name: slice(${state.lonMin}, ${state.lonMax})})
else:
    # 2D curvilinear grid (common for ocean / sea-ice variables)
    mask = (
        (ds[lat_name] >= ${state.latMin}) & (ds[lat_name] <= ${state.latMax}) &
        (ds[lon_name] >= ${state.lonMin}) & (ds[lon_name] <= ${state.lonMax})
    ).compute()
    dims = mask.dims
    subset = ds.isel({
        dims[0]: mask.any(dim=dims[1]),
        dims[1]: mask.any(dim=dims[0]),
    })

if "time" in subset.coords:
    # Clamp date bounds safely for 360_day and noleap/365_day model calendars
    def _safe_date(s, cal):
        y, m, d = (int(p) for p in s.split("-")[:3])
        if cal == "360_day":
            d = min(d, 30)
        elif cal in ("365_day", "noleap") and m == 2:
            d = min(d, 28)
        return f"{y:04d}-{m:02d}-{d:02d}"
    cal = getattr(subset["time"].dt, "calendar", "standard")
    subset = subset.sel(time=slice(_safe_date("${tStart}", cal), _safe_date("${tEnd}", cal)))

# 4. Save regional subset locally as NetCDF4
out_file = "cmip7_${v.branded}_${exp}_${slug}.nc"
subset.load().to_netcdf(out_file)
print("Saved:", out_file)`;
  }

  function updateGeneratedCode() {
    const v = state.selectedVar;
    const exp = document.getElementById("select-experiment").value;
    const grid = document.getElementById("select-grid").value;
    const tStart = document.getElementById("input-time-start").value;
    const tEnd = document.getElementById("input-time-end").value;

    document.getElementById("summary-selection").textContent =
      `${v.branded} · ${exp} · [${state.latMin}°, ${state.latMax}°] × [${state.lonMin}°, ${state.lonMax}°]`;

    let code = "";
    if (state.codeTab === "python") {
      const cartSources = Array.from(new Set(
        Object.values(state.cart).map(f => f.properties && f.properties["cmip7:source_id"]).filter(Boolean)
      ));
      code = buildPythonCode(cartSources);
    } else if (state.codeTab === "stac") {
      const extraGrid = grid === "any" ? "" : `,\n        {"op": "=", "args": [{"property": "cmip7:grid_label"}, "${grid}"]}`;
      code = `# Live ESGF-NG STAC search endpoint (CORS-enabled)
curl -s -X POST "https://discovery.east.esgf.io/search" \\
  -H "Content-Type: application/json" \\
  -d '{
    "collections": ["CMIP7"],
    "bbox": [${state.lonMin}, ${state.latMin}, ${state.lonMax}, ${state.latMax}],
    "datetime": "${tStart}T00:00:00Z/${tEnd}T23:59:59Z",
    "limit": 20,
    "filter": {
      "op": "and",
      "args": [
        {"op": "=", "args": [{"property": "latest"}, "true"]},
        {"op": "=", "args": [{"property": "cmip7:experiment_id"}, "${exp}"]},
        {"op": "=", "args": [{"property": "cmip7:variable_branded_name"}, "${v.branded}"]}${extraGrid}
      ]
    }
  }' | jq '.features[] | {id, source: .properties["cmip7:source_id"], grid: .properties["cmip7:grid_label"], files: (.assets | keys)}'`;
    } else {
      const gridFacet = grid === "any" ? "" : ` grid_label:${grid}`;
      code = `# Option A: Repo Python Checker CLI (zero external dependencies)
python3 scripts/cmip7_check_area.py \\
  --bbox ${state.lonMin} ${state.latMin} ${state.lonMax} ${state.latMax} \\
  --experiment ${exp} --variable ${v.id} --branded ${v.branded}

# Option B: ESGpull CLI (v0.10.0+ with ESGF-NG STAC support)
pip install esgpull
esgpull self install
esgpull add project:CMIP7 experiment_id:${exp} variable_id:${v.id}${gridFacet}
esgpull search
esgpull download
# Subset downloaded NetCDF files locally with CDO:
# cdo sellonlatbox,${state.lonMin},${state.lonMax},${state.latMin},${state.latMax} in.nc out.nc

# Option C: ESGF MetaGrid Web Portal (HTTP wget / Globus Bulk)
# 1. Open https://metagrid.esgf-west.org/ and filter Project = CMIP7
# 2. Sign in via Institutional SSO or GitHub (OpenID is retired)
# 3. Filter experiment_id=${exp}, variable_branded_name=${v.branded} -> Globus or wget`;
    }

    renderAnnotatedCode(code);
  }

  // --- Live ESGF-NG Dataset Browser & Download Cart ---
  function formatSize(bytes) {
    if (!bytes) return "—";
    const mb = bytes / (1024 * 1024);
    return mb >= 1024 ? (mb / 1024).toFixed(2) + " GB" : mb.toFixed(1) + " MB";
  }

  function formatYearRange(props) {
    const s = (props.start_datetime || "").slice(0, 4);
    const e = (props.end_datetime || "").slice(0, 4);
    return (s && e) ? `${s}–${e}` : "—";
  }

  function getFilteredLiveEntries() {
    const q = state.searchText.trim().toLowerCase();
    return state.liveItems
      .map((item, origIdx) => ({ item, origIdx }))
      .filter(({ item }) => {
        const p = item.properties || {};
        if (state.modelFilter !== "all" && (p["cmip7:source_id"] || "") !== state.modelFilter) return false;
        if (state.freqFilter !== "all" && (p["cmip7:frequency"] || "") !== state.freqFilter) return false;
        if (q) {
          const hay = [
            p["cmip7:source_id"],
            p["cmip7:institution_id"],
            p["cmip7:variant_label"],
            p["cmip7:frequency"],
            p["cmip7:grid_label"],
            p["cmip7:variable_branded_name"]
          ].join(" ").toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }

  function renderLiveFilterBar() {
    const bar = document.getElementById("live-filter-bar");
    const pillsEl = document.getElementById("model-filter-pills");
    const freqEl = document.getElementById("filter-live-freq");

    if (!state.liveItems.length) {
      bar.classList.add("hidden");
      pillsEl.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");

    const modelCounts = {};
    const freqs = new Set();
    for (const item of state.liveItems) {
      const p = item.properties || {};
      const m = p["cmip7:source_id"] || "Unknown";
      modelCounts[m] = (modelCounts[m] || 0) + 1;
      if (p["cmip7:frequency"]) freqs.add(p["cmip7:frequency"]);
    }

    const models = Object.entries(modelCounts).sort((a, b) => b[1] - a[1]);
    const pills = [
      `<button class="sm ${state.modelFilter === "all" ? "active" : ""}" onclick="setLiveModelFilter('all')">${tr("allLoaded", { n: state.liveItems.length })}</button>`,
      ...models.map(([m, cnt]) =>
        `<button class="sm ${state.modelFilter === m ? "active" : ""}" onclick="setLiveModelFilter('${m}')">${m} (${cnt})</button>`
      )
    ];
    pillsEl.innerHTML = pills.join("");

    const prevFreq = state.freqFilter;
    freqEl.innerHTML = `<option value="all">${tr("allFreqs")}</option>` +
      Array.from(freqs).sort().map(f => `<option value="${f}">${f}</option>`).join("");
    freqEl.value = freqs.has(prevFreq) ? prevFreq : "all";
    state.freqFilter = freqEl.value;
  }

  function renderPaginationBar() {
    const bar = document.getElementById("live-pagination-bar");
    const summaryEl = document.getElementById("pagination-summary");
    const moreBtn = document.getElementById("load-more-btn");
    const allBtn = document.getElementById("load-all-btn");

    if (!state.liveItems.length) {
      bar.classList.add("hidden");
      return;
    }

    const remaining = Math.max(0, state.totalMatched - state.liveItems.length);
    const hasNext = !!state.nextLink && remaining > 0;
    bar.classList.toggle("hidden", !hasNext);
    if (!hasNext) return;

    const nextSize = (state.nextLink.body && state.nextLink.body.limit) || 50;
    summaryEl.textContent = tr("paginationSummary", { loaded: state.liveItems.length, total: state.totalMatched });
    moreBtn.textContent = state.loadingMore ? tr("loadingText") : tr("btnLoadNext", { n: Math.min(nextSize, remaining) });
    allBtn.textContent = state.loadingMore ? tr("loadingText") : tr("btnLoadAllRem", { n: remaining });
    moreBtn.disabled = state.loadingMore;
    allBtn.disabled = state.loadingMore;
  }

  function renderLiveDatasets() {
    const wrap = document.getElementById("live-datasets-wrap");
    const tbody = document.getElementById("live-datasets-tbody");
    const selectAllEl = document.getElementById("select-all-visible");

    renderLiveFilterBar();
    renderPaginationBar();

    if (!state.liveItems.length) {
      wrap.classList.add("hidden");
      tbody.innerHTML = "";
      return;
    }

    wrap.classList.remove("hidden");
    const entries = getFilteredLiveEntries();
    if (selectAllEl) {
      selectAllEl.checked = entries.length > 0 && entries.every(({ item }) => !!state.cart[item.id]);
    }

    if (!entries.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="muted">${tr("noMatchFilter")}</td></tr>`;
      return;
    }

    tbody.innerHTML = entries.map(({ item, origIdx }) => {
      const p = item.properties || {};
      const id = item.id;
      const checked = !!state.cart[id];
      const expanded = !!state.expandedIds[id];
      const assets = Object.entries(item.assets || {});
      const expId = p["cmip7:experiment_id"] || "";
      const varLabel = p["cmip7:variant_label"] || "";
      const brandedName = p["cmip7:variable_branded_name"] || "";
      const freqVal = p["cmip7:frequency"] || "";
      const gridVal = p["cmip7:grid_label"] || "";
      let html = `
        <tr onmouseenter="previewItemFootprint(${origIdx})" onmouseleave="previewItemFootprint(-1)" onclick="toggleFilesRow(${origIdx})">
          <td onclick="event.stopPropagation()">
            <input type="checkbox" ${checked ? "checked" : ""} onchange="toggleDatasetCart(${origIdx}, this.checked)" />
          </td>
          <td><strong>${p["cmip7:source_id"] || "—"}</strong><div class="muted small">${p["cmip7:institution_id"] || ""}</div></td>
          <td class="mono">${expId ? `<span class="table-gloss-term" tabindex="0" data-gloss-term="${expId}">${expId}</span>` : "—"}<div class="muted small">${varLabel ? `<span class="table-gloss-term" tabindex="0" data-gloss-term="${varLabel}">${varLabel}</span>` : ""}</div></td>
          <td class="mono">${brandedName ? `<span class="table-gloss-term" tabindex="0" data-gloss-term="${brandedName}">${brandedName}</span>` : "—"}</td>
          <td class="mono">${freqVal ? `<span class="table-gloss-term" tabindex="0" data-gloss-term="${freqVal}">${freqVal}</span>` : "—"} · ${gridVal ? `<span class="table-gloss-term" tabindex="0" data-gloss-term="${gridVal}">${gridVal}</span>` : "—"}</td>
          <td class="mono">${formatYearRange(p)}</td>
          <td class="mono">${formatSize(p.size)}</td>
          <td><button class="sm" onclick="event.stopPropagation(); toggleFilesRow(${origIdx})">${expanded ? tr("btnHide") : tr("btnFiles")} (${assets.length})</button></td>
        </tr>
      `;
      if (expanded) {
        const cdoCmd = getCdoCommand();
        const drawerBanner = `
          <div class="drawer-note" data-gloss-scope>
            ${tr("drawerNote", { latMin: state.latMin, latMax: state.latMax, lonMin: state.lonMin, lonMax: state.lonMax })}
          </div>
        `;
        const filesHtml = assets.map(([fname, a]) => {
          const href = a.href || "#";
          const fSize = formatSize(a["file:size"]);
          return `
            <div class="file-item">
              <span class="mono small">${fname}</span>
              <div class="btn-group">
                <span class="pill">${tr("fullGlobePill")}</span>
                <span class="muted small mono">${fSize}</span>
                <a class="small" href="${href}" target="_blank" rel="noopener noreferrer">${tr("downloadGlobalNc")}</a>
              </div>
            </div>
          `;
        }).join("");
        const cdoBar = assets.length ? `
          <div class="file-item">
            <span class="mono small muted">${tr("cropAfterDownload")} <span style="color:var(--fg);">${cdoCmd}</span></span>
            <button class="sm" onclick="event.stopPropagation(); copyCdoCommand(this)">${tr("btnCopyCdo")}</button>
          </div>
        ` : "";
        html += `<tr class="files-row"><td colspan="8"><div class="file-list">${drawerBanner}${filesHtml || `<span class="muted small">${tr("noHttpAssets")}</span>`}${cdoBar}</div></td></tr>`;
      }
      return html;
    }).join("");
    annotateGlossaryTerms(tbody);
  }

  function setLiveModelFilter(model) {
    state.modelFilter = model;
    renderLiveDatasets();
  }

  function onLiveClientFilter() {
    state.freqFilter = document.getElementById("filter-live-freq").value;
    state.searchText = document.getElementById("live-search-input").value;
    renderLiveDatasets();
  }

  function toggleSelectAllVisible(checked) {
    for (const { item } of getFilteredLiveEntries()) {
      if (checked) state.cart[item.id] = item;
      else delete state.cart[item.id];
    }
    updateCartBar();
    renderLiveDatasets();
    updateGeneratedCode();
  }

  function updateCartBar() {
    const bar = document.getElementById("cart-bar");
    const items = Object.values(state.cart);
    if (!items.length) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    let fileCount = 0;
    let totalBytes = 0;
    for (const it of items) {
      const assets = Object.values(it.assets || {});
      fileCount += assets.length;
      totalBytes += (it.properties && it.properties.size) || 0;
    }
    document.getElementById("cart-summary").textContent =
      tr("cartSummary", { n: items.length, files: fileCount, size: formatSize(totalBytes) });
  }

  function previewItemFootprint(idx) {
    if (idx < 0 || !state.liveItems[idx] || !state.liveItems[idx].bbox) {
      state.previewBbox = null;
    } else {
      state.previewBbox = state.liveItems[idx].bbox;
    }
    drawMap();
  }

  function toggleFilesRow(idx) {
    const item = state.liveItems[idx];
    if (!item) return;
    state.expandedIds[item.id] = !state.expandedIds[item.id];
    renderLiveDatasets();
  }

  function toggleDatasetCart(idx, checked) {
    const item = state.liveItems[idx];
    if (!item) return;
    if (checked) state.cart[item.id] = item;
    else delete state.cart[item.id];
    updateCartBar();
    renderLiveDatasets();
    updateGeneratedCode();
  }

  function clearCart() {
    state.cart = {};
    updateCartBar();
    renderLiveDatasets();
    updateGeneratedCode();
  }

  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getCdoCommand() {
    const slug = state.regionName.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "area";
    return `cdo sellonlatbox,${state.lonMin},${state.lonMax},${state.latMin},${state.latMax} in.nc ${slug}_subset.nc`;
  }

  function downloadWgetScript() {
    const items = Object.values(state.cart);
    if (!items.length) return;
    const lines = [
      "#!/usr/bin/env bash",
      "set -euo pipefail",
      `# CMIP7 full-globe NetCDF downloads (${state.regionName}: bbox=[${state.lonMin},${state.latMin},${state.lonMax},${state.latMax}])`,
      `# Note: Official ESGF mirrors serve global files. To crop each downloaded file to your box, run:`,
      `# ${getCdoCommand()}`,
      ""
    ];
    for (const it of items) {
      lines.push(`# Dataset: ${it.id}`);
      for (const [fname, asset] of Object.entries(it.assets || {})) {
        if (asset.href) lines.push(`wget -c "${asset.href}" -O "${fname}"`);
      }
      lines.push("");
    }
    triggerDownload("download_cmip7.sh", lines.join("\n"), "text/x-shellscript");
  }

  function downloadPythonScript() {
    const cartSources = Array.from(new Set(
      Object.values(state.cart).map(f => f.properties && f.properties["cmip7:source_id"]).filter(Boolean)
    ));
    triggerDownload("subset_cmip7.py", buildPythonCode(cartSources), "text/x-python");
  }

  function appendStacFeatures(features) {
    const seen = new Set(state.liveItems.map(it => it.id));
    for (const f of features) {
      if (!seen.has(f.id)) {
        seen.add(f.id);
        state.liveItems.push(f);
      }
    }
  }

  function updateEsgfStatusBanner() {
    const statusEl = document.getElementById("live-esgf-status");
    const v = state.selectedVar;
    const exp = document.getElementById("select-experiment").value;
    if (state.liveItems.length === 0) {
      statusEl.innerHTML = tr("statusZero", { branded: v.branded, exp });
    } else {
      const host = state.activeEndpoint ? new URL(state.activeEndpoint).host : "ESGF-NG";
      statusEl.innerHTML = tr("statusMatched", { total: state.totalMatched, host, shown: state.liveItems.length });
    }
  }

  async function fetchStacNextPage() {
    if (!state.nextLink) return false;
    const link = state.nextLink;
    const method = (link.method || "POST").toUpperCase();
    const url = link.href || state.activeEndpoint;
    const opts = { method, headers: { "Content-Type": "application/json" } };
    if (method === "POST" && link.body) {
      opts.body = JSON.stringify(link.body);
    }
    const resp = await fetch(url, opts);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    appendStacFeatures(data.features || []);
    if (typeof data.numberMatched === "number") state.totalMatched = data.numberMatched;
    state.nextLink = (data.links || []).find(l => l.rel === "next") || null;
    return true;
  }

  async function loadNextEsgfPage() {
    if (!state.nextLink || state.loadingMore) return;
    state.loadingMore = true;
    renderPaginationBar();
    try {
      await fetchStacNextPage();
      updateEsgfStatusBanner();
    } catch (err) {
      document.getElementById("live-esgf-status").innerHTML = tr("statusLoadErr", { msg: err.message });
    } finally {
      state.loadingMore = false;
      renderLiveDatasets();
    }
  }

  async function loadAllEsgfPages() {
    if (!state.nextLink || state.loadingMore) return;
    state.loadingMore = true;
    renderPaginationBar();
    const statusEl = document.getElementById("live-esgf-status");
    let pages = 0;
    try {
      while (state.nextLink && pages < 20 && state.liveItems.length < 2000) {
        pages++;
        statusEl.innerHTML = tr("statusLoadingMore", { loaded: state.liveItems.length, total: state.totalMatched });
        await fetchStacNextPage();
        renderLiveDatasets();
      }
      updateEsgfStatusBanner();
    } catch (err) {
      statusEl.innerHTML = tr("statusStoppedErr", { msg: err.message, shown: state.liveItems.length });
    } finally {
      state.loadingMore = false;
      renderLiveDatasets();
    }
  }

  async function checkLiveEsgf() {
    const statusEl = document.getElementById("live-esgf-status");
    const v = state.selectedVar;
    const exp = document.getElementById("select-experiment").value;
    const grid = document.getElementById("select-grid").value;
    const pageChoice = (document.getElementById("select-page-size") || {}).value || "50";
    const wantAll = pageChoice === "all";
    const pageLimit = wantAll ? 100 : (parseInt(pageChoice, 10) || 50);

    state.modelFilter = "all";
    state.freqFilter = "all";
    state.searchText = "";
    const searchEl = document.getElementById("live-search-input");
    if (searchEl) searchEl.value = "";
    state.nextLink = null;

    statusEl.innerHTML = tr("statusQuerying", { branded: v.branded, exp });

    const args = [
      { op: "=", args: [{ property: "latest" }, "true"] },
      { op: "=", args: [{ property: "cmip7:experiment_id" }, exp] },
      { op: "=", args: [{ property: "cmip7:variable_branded_name" }, v.branded] }
    ];
    if (grid !== "any") {
      args.push({ op: "=", args: [{ property: "cmip7:grid_label" }, grid] });
    }

    const body = JSON.stringify({
      collections: ["CMIP7"],
      bbox: [state.lonMin, state.latMin, state.lonMax, state.latMax],
      limit: pageLimit,
      filter: { op: "and", args }
    });

    let lastErr = null;
    for (const endpoint of STAC_ENDPOINTS) {
      try {
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        state.liveItems = data.features || [];
        state.totalMatched = data.numberMatched ?? state.liveItems.length;
        state.activeEndpoint = endpoint;
        state.nextLink = (data.links || []).find(l => l.rel === "next") || null;

        renderLiveDatasets();
        updateEsgfStatusBanner();
        if (wantAll && state.nextLink) {
          await loadAllEsgfPages();
        }
        return;
      } catch (err) {
        lastErr = err;
      }
    }

    state.liveItems = [];
    state.totalMatched = 0;
    state.nextLink = null;
    renderLiveDatasets();
    statusEl.innerHTML = tr("statusFetchUnavail", { msg: lastErr ? lastErr.message : "network" });
  }

  function maybeAutoQuery() {
    const toggle = document.getElementById("auto-query-toggle");
    if (!toggle || !toggle.checked) return;
    if (typeof location !== "undefined" && (location.protocol === "http:" || location.protocol === "https:")) {
      checkLiveEsgf();
    }
  }

  function syncCodeMethodUi() {
    const pyBtn = document.getElementById("code-tab-python");
    const moreBtn = document.getElementById("code-more-btn");
    const moreLabel = document.getElementById("code-more-label");
    const menu = document.getElementById("code-methods-menu");
    const dlLabel = document.getElementById("download-code-label");

    if (pyBtn) pyBtn.classList.toggle("active", state.codeTab === "python");
    if (moreBtn) {
      moreBtn.classList.toggle("active", state.codeTab !== "python");
      moreBtn.setAttribute("aria-expanded", state.codeMenuOpen ? "true" : "false");
    }
    if (moreLabel) {
      if (state.codeTab === "stac") moreLabel.textContent = tr("codeTabStac");
      else if (state.codeTab === "cli") moreLabel.textContent = tr("codeTabCli");
      else moreLabel.textContent = tr("codeOtherMethods");
    }
    if (menu) menu.classList.toggle("hidden", !state.codeMenuOpen);
    ["python", "stac", "cli"].forEach(t => {
      const opt = document.getElementById("code-opt-" + t);
      if (opt) opt.classList.toggle("active", t === state.codeTab);
    });
    if (dlLabel) {
      dlLabel.textContent = state.codeTab === "python" ? tr("btnDownloadPy") : tr("btnDownloadSh");
    }
  }

  function toggleCodeMethodsMenu(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    state.codeMenuOpen = !state.codeMenuOpen;
    syncCodeMethodUi();
  }

  function switchCodeTab(tab) {
    state.codeTab = tab;
    state.codeMenuOpen = false;
    syncCodeMethodUi();
    updateGeneratedCode();
  }

  function downloadCurrentScript() {
    const code = (document.getElementById("code-output") || {}).textContent || "";
    if (!code) return;
    if (state.codeTab === "python") {
      triggerDownload("subset_cmip7.py", code, "text/x-python");
    } else if (state.codeTab === "stac") {
      triggerDownload("stac_query_cmip7.sh", "#!/usr/bin/env bash\n" + code + "\n", "text/x-shellscript");
    } else {
      triggerDownload("cli_workflow_cmip7.sh", "#!/usr/bin/env bash\n" + code + "\n", "text/x-shellscript");
    }
  }

  function switchMainTab(tab) {
    let target = "explorer";
    if (tab === "guides" || tab === "guidelines" || tab === "faq") target = "guides";
    else if (tab === "quickstart" || tab === "quick-start" || tab === "start") target = "quickstart";
    else if (tab === "preview" || tab === "warming" || tab === "climate-preview") target = "preview";
    ["explorer", "quickstart", "preview", "guides"].forEach(k => {
      const panel = document.getElementById("panel-" + k);
      const btn = document.getElementById("tab-btn-" + k);
      if (panel) panel.classList.toggle("hidden", k !== target);
      if (btn) btn.classList.toggle("active", k === target);
    });
    hideGlossPopover();
    if (target !== "preview") {
      stopPreviewPlayback();
      stopPreviewSpin();
    }
    if (target === "explorer") drawMap();
    else if (target === "preview") {
      if (!state.previewOpenedOnce) {
        state.previewOpenedOnce = true;
        if (state.regionName === "South America" && state.latMin === -56 && state.latMax === 13 && state.lonMin === -82 && state.lonMax === -34) {
          applyPreviewPreset("Global", -90, 90, -180, 180);
          return;
        }
      }
      centerPreviewGlobeOnBox(false);
      renderPreviewPanel();
    }
  }

  function toggleAllFaq(openState) {
    document.querySelectorAll("#panel-guides details.faq-item").forEach(d => {
      d.open = !!openState;
    });
  }

  function syncLayersUi() {
    ["atlas", "satellite"].forEach(k => {
      const btn = document.getElementById("layer-opt-" + k);
      if (btn) btn.classList.toggle("active", state.basemap === k);
    });
    const layersBtn = document.getElementById("layers-toggle-btn");
    if (layersBtn) {
      layersBtn.classList.toggle("active", state.layersMenuOpen || state.basemap !== "atlas");
      layersBtn.setAttribute("aria-expanded", state.layersMenuOpen ? "true" : "false");
    }
    const popover = document.getElementById("map-layers-popover");
    if (popover) popover.classList.toggle("hidden", !state.layersMenuOpen);

    const bChk = document.getElementById("chk-map-borders");
    if (bChk) bChk.checked = state.showBorders;
    const gChk = document.getElementById("chk-map-grid");
    if (gChk) gChk.checked = state.showGrid;
    updateMapAttribution();
  }

  function toggleLayersMenu(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    state.layersMenuOpen = !state.layersMenuOpen;
    syncLayersUi();
  }

  function setBasemap(layerKey) {
    if (layerKey !== "atlas" && !RASTER_LAYERS[layerKey]) return;
    state.basemap = layerKey;
    syncLayersUi();
    drawMap();
  }

  function toggleMapOverlay(kind, checked) {
    if (kind === "borders") state.showBorders = !!checked;
    else if (kind === "grid") state.showGrid = !!checked;
    syncLayersUi();
    drawMap();
  }

  document.addEventListener("pointerdown", (e) => {
    if (state.layersMenuOpen) {
      const pop = document.getElementById("map-layers-popover");
      const btn = document.getElementById("layers-toggle-btn");
      if (!((pop && pop.contains(e.target)) || (btn && btn.contains(e.target)))) {
        state.layersMenuOpen = false;
        syncLayersUi();
      }
    }
    if (state.codeMenuOpen) {
      const menu = document.getElementById("code-methods-menu");
      const btn = document.getElementById("code-more-btn");
      if (!((menu && menu.contains(e.target)) || (btn && btn.contains(e.target)))) {
        state.codeMenuOpen = false;
        syncCodeMethodUi();
      }
    }
    const csWrap = document.querySelector(".country-search-wrap");
    if (csWrap && !csWrap.contains(e.target)) {
      closeCountrySearch();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.layersMenuOpen) {
        state.layersMenuOpen = false;
        syncLayersUi();
      }
      if (state.codeMenuOpen) {
        state.codeMenuOpen = false;
        syncCodeMethodUi();
      }
      closeCiteModal();
      hideGlossPopover();
    }
  });

  const THEME_ICONS = {
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>'
  };

  function syncThemeButtonLabel() {
    const btn = document.getElementById("theme-toggle-btn");
    if (!btn) return;
    const isLight = document.documentElement.classList.contains("light");
    const label = isLight ? tr("switchToDark") : tr("switchToLight");
    btn.innerHTML = isLight ? THEME_ICONS.moon : THEME_ICONS.sun;
    btn.title = label;
    btn.setAttribute("aria-label", label);
  }

  function toggleTheme() {
    const isLight = document.documentElement.classList.toggle("light");
    try {
      localStorage.setItem("cmip7_theme", isLight ? "light" : "dark");
    } catch (_) {}
    syncThemeButtonLabel();
    drawMap();
    const prevPanel = document.getElementById("panel-preview");
    if (prevPanel && !prevPanel.classList.contains("hidden")) {
      drawPreviewMap();
    }
  }

  function copyWithFeedback(text, btn, defaultLabel, copiedLabel) {
    if (!text || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      if (!btn) return;
      btn.textContent = copiedLabel || tr("btnCopied");
      setTimeout(() => { btn.textContent = defaultLabel; }, 1500);
    });
  }

  function copyCode() {
    copyWithFeedback(document.getElementById("code-output").textContent, document.getElementById("copy-btn"), tr("btnCopy"), tr("btnCopied"));
  }

  function copyCdoCommand(btn) {
    copyWithFeedback(getCdoCommand(), btn, tr("btnCopyCdo"), tr("btnCopied"));
  }

  function openCiteModal(e) {
    if (e && e.preventDefault) e.preventDefault();
    const modal = document.getElementById("cite-modal");
    if (modal) modal.classList.remove("hidden");
  }

  function closeCiteModal() {
    const modal = document.getElementById("cite-modal");
    if (modal) modal.classList.add("hidden");
  }

  function copyCitation(fmt, btn) {
    const citations = {
      "cmip7-apa": "Dunne, J. P., Hewitt, H. T., Arblaster, J. M., Bonou, F., Boucher, O., Cavazos, T., Dingley, B., Durack, P. J., Hassler, B., Juckes, M., Miyakawa, T., Mizielinski, M., Naik, V., Nicholls, Z., O'Rourke, E., Pincus, R., Sanderson, B. M., Simpson, I. R., & Taylor, K. E. (2025). An evolving Coupled Model Intercomparison Project phase 7 (CMIP7) and Fast Track in support of future climate assessment. Geoscientific Model Development, 18, 6671–6700. https://doi.org/10.5194/gmd-18-6671-2025",
      "cmip7-bibtex": `@article{dunne_2025_cmip7,
  author  = {Dunne, John P. and Hewitt, Helene T. and Arblaster, Julie M. and Bonou, F. and Boucher, Olivier and Cavazos, Tereza and Dingley, Beth and Durack, Paul J. and Hassler, Birgit and Juckes, Martin and Miyakawa, Tomoki and Mizielinski, Matthew and Naik, Vaishali and Nicholls, Zebedee and O'Rourke, Eleanor and Pincus, Robert and Sanderson, Benjamin M. and Simpson, Isla R. and Taylor, Karl E.},
  title   = {An evolving Coupled Model Intercomparison Project phase 7 (CMIP7) and Fast Track in support of future climate assessment},
  journal = {Geoscientific Model Development},
  volume  = {18},
  pages   = {6671--6700},
  year    = {2025},
  doi     = {10.5194/gmd-18-6671-2025},
  url     = {https://doi.org/10.5194/gmd-18-6671-2025}
}`,
      apa: "Camargo, M. G. P. (2026). CMIP7 Area Explorer & ESGF-NG Web Portal (Version 1.3.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.24599748",
      bibtex: `@software{camargo_2026_cmip7_area_explorer,
  author       = {Camargo, Marcelo G. P.},
  title        = {CMIP7 Area Explorer \\& ESGF-NG Web Portal},
  year         = 2026,
  publisher    = {Zenodo},
  version      = {1.3.0},
  doi          = {10.5281/zenodo.24599748},
  url          = {https://doi.org/10.5281/zenodo.24599748}
}`
    };
    const isBib = fmt.endsWith("bibtex");
    const label = isBib ? tr("btnCopyBibtex") : tr("btnCopyApa");
    copyWithFeedback(citations[fmt] || citations.apa, btn, label, tr("btnCopied"));
  }

  // --- Option 1C: Universal Inline Glossary, Technical Token & Decoder Popover ---
  const BRANDED_VAR_RE = /^([a-z0-9]+)_(tavg|tmax|tmin|tsum|tpt)-([a-z0-9]+)-(hxy|hxys|hy|h0)-(u|sea|lnd|is|si)$/;
  const RIPF_VARIANT_RE = /^r(\d+)i(\d+)p(\d+)f(\d+)$/i;

  // Unambiguous technical tokens safe to auto-underline in prose & code boxes
  const AUTO_TECH_TOKENS = [
    "cdo sellonlatbox", "abrupt-4xCO2", "to_dataset_dict", "assign_coords",
    "variant_label", "sellonlatbox", "intake-esgf", "intake_esgf",
    "grid_label", "to_netcdf", "source_id", "piControl",
    "ocnBgchem", "scen7-vl", "esm-hist", "tas_tmax", "tas_tmin", "tas_tavg",
    "1pctCO2", "360_day", "MetaGrid", "scen7-m", "scen7-h", "esgpull",
    "ds.isel", "seaIce", "xarray", "noleap", "Globus", "ds.sel",
    "siconc", "fgco2", "_glb_", "mrso", "g110", "g126", "g108", "g124", "g216",
    "wget", "zos", "tos", "NaN"
  ];
  const MONO_ONLY_TOKENS = ["historical", "amip"];

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function stripHtmlTags(s) {
    return String(s || "").replace(/<[^>]+>/g, "");
  }

  function getActiveDict() {
    return (window.CMIP7_I18N && window.CMIP7_I18N.getDict) ? window.CMIP7_I18N.getDict() : {};
  }

  function resolveTooltipEntry(termKey, helpKey) {
    const dict = getActiveDict();

    if (helpKey && dict.controlHelp && dict.controlHelp[helpKey]) {
      const [meaning, desc] = dict.controlHelp[helpKey];
      return { tag: dict.popKindControl || "Filter Guide", kind: "", meaning, desc };
    }

    const raw = String(termKey || "").trim();
    if (!raw) return null;

    // 1. Dynamic CMIP7 Branded Variable Decoder (e.g. tas_tmax-h2m-hxy-u)
    const bm = raw.match(BRANDED_VAR_RE);
    if (bm && dict.decoder) {
      const [, root, stat, level, grid, mask] = bm;
      const dec = dict.decoder;
      const rootDesc = (dec.roots && dec.roots[root]) || root;
      const statDesc = (dec.stats && dec.stats[stat]) || stat;
      const lvlDesc = (dec.levels && dec.levels[level]) || level;
      const gridDesc = (dec.grids && dec.grids[grid]) || grid;
      const maskDesc = (dec.masks && dec.masks[mask]) || mask;
      const title = (dec.brandedTitle || "{root} · {stat}")
        .replace("{root}", rootDesc)
        .replace("{stat}", statDesc);
      const desc = (dec.brandedFmt || "{level} · {grid} · {mask}")
        .replace("{root}", rootDesc)
        .replace("{stat}", statDesc)
        .replace("{level}", lvlDesc)
        .replace("{grid}", gridDesc)
        .replace("{mask}", maskDesc);
      return {
        tag: raw,
        kind: dict.popKindBranded || "CMIP7 Branded Variable",
        meaning: title,
        desc
      };
    }

    // 2. Dynamic RIPF Ensemble Variant Decoder (e.g. r6i1p1f2)
    const vm = raw.match(RIPF_VARIANT_RE);
    if (vm && dict.decoder) {
      const [, r, i, p, f] = vm;
      const dec = dict.decoder;
      return {
        tag: raw,
        kind: dict.popKindVariant || "CMIP Ensemble Member",
        meaning: (dec.variantTitle || "Ensemble Member {code}").replace("{code}", raw),
        desc: (dec.variantFmt || "Realization #{r} · Initialization #{i} · Physics #{p} · Forcing #{f}.")
          .replace("{r}", r).replace("{i}", i).replace("{p}", p).replace("{f}", f)
      };
    }

    // 3. Technical terms dictionary (scenarios, xarray/CDO calls, grids, realms)
    if (dict.techTerms) {
      const tech = dict.techTerms[raw] || dict.techTerms[raw.toLowerCase()];
      if (tech) {
        return {
          tag: raw,
          kind: dict.popKindTech || "Climate / Code Term",
          meaning: tech[0],
          desc: tech[1]
        };
      }
    }

    // 4. Glossary 30-term dictionary
    if (Array.isArray(dict.glossary)) {
      const lower = raw.toLowerCase();
      const found = dict.glossary.find(([acro]) => acro === raw) ||
        dict.glossary.find(([acro]) => acro.toLowerCase() === lower);
      if (found) {
        return {
          tag: found[0],
          kind: dict.popKindGlossary || "Glossary",
          meaning: found[1],
          desc: stripHtmlTags(found[2])
        };
      }
    }

    return null;
  }

  function buildAutoTermRegex(includeMonoOnly) {
    const dict = getActiveDict();
    const glossTerms = Array.isArray(dict.glossary) ? dict.glossary.map(([a]) => a) : [];
    const extras = includeMonoOnly ? MONO_ONLY_TOKENS : [];
    const all = Array.from(new Set([...glossTerms, ...AUTO_TECH_TOKENS, ...extras]))
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    const parts = [
      "[a-z0-9]+_(?:tavg|tmax|tmin|tsum|tpt)-[a-z0-9]+-(?:hxy|hxys|hy|h0)-(?:u|sea|lnd|is|si)",
      "r\\d+i\\d+p\\d+f\\d+",
      ...all.map(escapeRegex)
    ];
    return new RegExp(`(${parts.join("|")})`, "g");
  }

  function isWordBoundaryChar(ch) {
    return !!ch && /[A-Za-z0-9_]/.test(ch);
  }

  function buildAnnotatedCodeHtml(code) {
    const re = buildAutoTermRegex(true);
    let out = "";
    let last = 0;
    let m;
    while ((m = re.exec(code)) !== null) {
      const tok = m[0];
      const idx = m.index;
      const before = idx > 0 ? code[idx - 1] : "";
      const after = idx + tok.length < code.length ? code[idx + tok.length] : "";
      const startsAlpha = /^[A-Za-z0-9]/.test(tok);
      const endsAlpha = /[A-Za-z0-9]$/.test(tok);
      if ((startsAlpha && isWordBoundaryChar(before)) || (endsAlpha && isWordBoundaryChar(after))) {
        continue;
      }
      if (!resolveTooltipEntry(tok)) continue;
      out += escapeHtml(code.slice(last, idx));
      out += `<span class="code-gloss-term" tabindex="0" data-gloss-term="${escapeHtml(tok)}">${escapeHtml(tok)}</span>`;
      last = idx + tok.length;
    }
    out += escapeHtml(code.slice(last));
    return out;
  }

  function renderAnnotatedCode(code) {
    const pre = document.getElementById("code-output");
    if (!pre) return;
    pre.innerHTML = buildAnnotatedCodeHtml(code);
  }

  function annotateGlossaryTerms(rootEl) {
    const root = rootEl || document;
    const scopes = root.matches && root.matches("[data-gloss-scope]")
      ? [root]
      : Array.from(root.querySelectorAll("[data-gloss-scope]"));
    if (!scopes.length) return;

    const reProse = buildAutoTermRegex(false);
    const reMono = buildAutoTermRegex(true);
    const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "INPUT", "SELECT", "TEXTAREA", "OPTION", "BUTTON", "A", "SUMMARY"]);

    scopes.forEach(scope => {
      const seen = new Set();
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          let p = node.parentNode;
          while (p && p !== scope) {
            if (SKIP_TAGS.has(p.nodeName)) return NodeFilter.FILTER_REJECT;
            if (p.classList && (p.classList.contains("gloss-term") || p.classList.contains("code-gloss-term") || p.classList.contains("table-gloss-term"))) {
              return NodeFilter.FILTER_REJECT;
            }
            p = p.parentNode;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) textNodes.push(n);

      textNodes.forEach(textNode => {
        const text = textNode.nodeValue;
        const inMono = !!(textNode.parentNode && textNode.parentNode.closest && textNode.parentNode.closest(".mono"));
        const re = inMono ? reMono : reProse;
        re.lastIndex = 0;
        let last = 0;
        let frag = null;
        let m;
        while ((m = re.exec(text)) !== null) {
          const tok = m[0];
          const idx = m.index;
          const before = idx > 0 ? text[idx - 1] : "";
          const after = idx + tok.length < text.length ? text[idx + tok.length] : "";
          const startsAlpha = /^[A-Za-z0-9]/.test(tok);
          const endsAlpha = /[A-Za-z0-9]$/.test(tok);
          if ((startsAlpha && isWordBoundaryChar(before)) || (endsAlpha && isWordBoundaryChar(after))) {
            continue;
          }
          // Avoid underlining inside URLs/hostnames like discovery.east.esgf.io
          if (before === "." || before === "/" || after === "/") continue;
          const normKey = tok.toLowerCase();
          if (seen.has(normKey)) continue;
          if (!resolveTooltipEntry(tok)) continue;

          seen.add(normKey);
          if (!frag) frag = document.createDocumentFragment();
          if (idx > last) frag.appendChild(document.createTextNode(text.slice(last, idx)));
          const span = document.createElement("span");
          span.className = "gloss-term";
          span.tabIndex = 0;
          span.setAttribute("data-gloss-term", tok);
          span.textContent = tok;
          frag.appendChild(span);
          last = idx + tok.length;
        }
        if (frag) {
          if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
          textNode.parentNode.replaceChild(frag, textNode);
        }
      });
    });
  }

  let activePopoverTarget = null;

  function showGlossPopover(target) {
    const pop = document.getElementById("gloss-popover");
    if (!pop || !target) return;
    const entry = resolveTooltipEntry(target.getAttribute("data-gloss-term"), target.getAttribute("data-help-key"));
    if (!entry) return;

    document.getElementById("gloss-pop-tag").textContent = entry.tag;
    document.getElementById("gloss-pop-kind").textContent = entry.kind;
    document.getElementById("gloss-pop-meaning").textContent = entry.meaning;
    document.getElementById("gloss-pop-desc").textContent = entry.desc;

    pop.style.left = "0px";
    pop.style.top = "0px";
    pop.classList.add("visible");
    pop.setAttribute("aria-hidden", "false");

    const rect = target.getBoundingClientRect();
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));
    let top = rect.top - ph - 8;
    if (top < 12) top = rect.bottom + 8;

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
    activePopoverTarget = target;
  }

  function hideGlossPopover() {
    const pop = document.getElementById("gloss-popover");
    if (pop) {
      pop.classList.remove("visible");
      pop.setAttribute("aria-hidden", "true");
    }
    activePopoverTarget = null;
  }

  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-gloss-term], [data-help-key]");
    if (t) showGlossPopover(t);
  });
  document.addEventListener("mouseout", (e) => {
    const t = e.target.closest("[data-gloss-term], [data-help-key]");
    if (t && (!e.relatedTarget || !t.contains(e.relatedTarget))) hideGlossPopover();
  });
  document.addEventListener("focusin", (e) => {
    const t = e.target.closest("[data-gloss-term], [data-help-key]");
    if (t) showGlossPopover(t);
  });
  document.addEventListener("focusout", (e) => {
    if (e.target.closest("[data-gloss-term], [data-help-key]")) hideGlossPopover();
  });
  document.addEventListener("click", (e) => {
    const helpBtn = e.target.closest(".field-qmark[data-help-key]");
    if (helpBtn) {
      e.preventDefault();
      e.stopPropagation();
      if (activePopoverTarget === helpBtn) hideGlossPopover();
      else showGlossPopover(helpBtn);
      return;
    }
    const term = e.target.closest("[data-gloss-term]");
    if (term) {
      if (activePopoverTarget === term) hideGlossPopover();
      else showGlossPopover(term);
      return;
    }
    if (activePopoverTarget) hideGlossPopover();
  });
  window.addEventListener("scroll", hideGlossPopover, { passive: true });

  // --- Collapsible & Searchable Glossary ---
  function syncGlossaryDrawer() {
    const drawer = document.getElementById("glossary-drawer");
    const btn = document.getElementById("glossary-toggle-btn");
    const input = document.getElementById("glossary-search-input");
    const tbody = document.getElementById("glossary-tbody");
    const emptyEl = document.getElementById("glossary-empty-msg");
    const badgeEl = document.getElementById("glossary-count-badge");
    if (!drawer || !tbody) return;

    const q = ((input && input.value) || "").trim().toLowerCase();
    const rows = Array.from(tbody.querySelectorAll("tr"));
    let visibleCount = 0;
    rows.forEach(trEl => {
      const match = !q || trEl.textContent.toLowerCase().includes(q);
      trEl.classList.toggle("hidden", !match);
      if (match) visibleCount++;
    });

    const isOpen = state.glossaryOpen || q.length > 0;
    drawer.classList.toggle("hidden", !isOpen);
    if (btn) {
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      btn.textContent = isOpen ? tr("glossaryHideList") : tr("glossaryBrowseAll");
    }
    if (emptyEl) emptyEl.classList.toggle("hidden", visibleCount > 0);
    if (badgeEl) {
      badgeEl.textContent = q ? `(${visibleCount}/${rows.length})` : `(${rows.length})`;
    }
  }

  function toggleGlossaryDrawer() {
    const input = document.getElementById("glossary-search-input");
    if (state.glossaryOpen && input && input.value) {
      input.value = "";
    }
    state.glossaryOpen = !state.glossaryOpen;
    syncGlossaryDrawer();
  }

  function onGlossarySearch() {
    syncGlossaryDrawer();
  }

  // --- Quick Start Tab (3-Click Chooser & Explore by Topic) ---
  const QS_GOAL_ORDER = ["heat", "flood", "drought", "coast", "polar", "carbon"];
  const QS_ROLE_ORDER = ["planner", "student", "researcher"];
  const QS_TIME_ORDER = ["hist", "near", "late"];
  let qsToastTimer = null;

  function showQsToast(msg) {
    const toast = document.getElementById("qs-toast");
    const textEl = document.getElementById("qs-toast-text");
    if (!toast || !textEl) return;
    textEl.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(qsToastTimer);
    qsToastTimer = setTimeout(() => toast.classList.add("hidden"), 4600);
  }

  function pickQuickStart(group, val) {
    if (group === "goal") state.qsGoal = val;
    else if (group === "role") state.qsRole = val;
    else if (group === "time") state.qsTime = val;
    renderQuickStart();
  }

  function getChooserTargetParams(goalKey, timeKey) {
    const dict = getActiveDict();
    const g = dict.qsGoals && dict.qsGoals[goalKey];
    if (!g) return null;
    if (timeKey === "hist") {
      return {
        exp: goalKey === "carbon" ? "esm-hist" : "historical",
        tStart: "1985-01-01",
        tEnd: "2014-12-31",
        windowLabel: "1985–2014"
      };
    }
    if (timeKey === "near") {
      return {
        exp: goalKey === "carbon" ? "scen7-h" : g.defaultExp,
        tStart: "2030-01-01",
        tEnd: "2050-12-31",
        windowLabel: "2030–2050"
      };
    }
    return {
      exp: goalKey === "carbon" ? "scen7-h" : g.defaultExp,
      tStart: "2070-01-01",
      tEnd: "2100-12-31",
      windowLabel: "2070–2100"
    };
  }

  const QS_ICONS = {
    heat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"></path></svg>',
    flood: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"></path><path d="M8 19v2"></path><path d="M12 17v4"></path><path d="M16 19v2"></path></svg>',
    drought: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path><line x1="4" y1="4" x2="20" y2="20"></line></svg>',
    coast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path></svg>',
    polar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line></svg>',
    carbon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>',
    clock: '<svg class="qs-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    code: '<svg class="qs-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
    branch: '<svg class="qs-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>',
    layers: '<svg class="qs-mini-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 12 12 17 22 12"></polyline><polyline points="2 17 12 22 22 17"></polyline></svg>',
    sliders: '<svg class="qs-mini-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>',
    clockMini: '<svg class="qs-mini-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    info: '<svg class="qs-keep-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
  };

  function renderQuickStart() {
    const dict = getActiveDict();
    if (!dict.qsGoals) return;

    const goalBox = document.getElementById("qs-goal-chips");
    const roleBox = document.getElementById("qs-role-chips");
    const timeBox = document.getElementById("qs-time-chips");
    const outBox = document.getElementById("qs-chooser-output");
    const topicsGrid = document.getElementById("qs-topics-grid");
    if (!goalBox || !roleBox || !timeBox || !outBox || !topicsGrid) return;

    goalBox.innerHTML = QS_GOAL_ORDER.map(k => `
      <button type="button" class="qs-chip ${state.qsGoal === k ? "active" : ""}" onclick="pickQuickStart('goal', '${k}')">${dict.qsGoals[k].chip}</button>
    `).join("");

    roleBox.innerHTML = QS_ROLE_ORDER.map(k => `
      <button type="button" class="qs-chip ${state.qsRole === k ? "active" : ""}" onclick="pickQuickStart('role', '${k}')">${dict.qsRoles[k]}</button>
    `).join("");

    timeBox.innerHTML = QS_TIME_ORDER.map(k => `
      <button type="button" class="qs-chip ${state.qsTime === k ? "active" : ""}" onclick="pickQuickStart('time', '${k}')">${dict.qsTimes[k]}</button>
    `).join("");

    const g = dict.qsGoals[state.qsGoal] || dict.qsGoals.heat;
    const params = getChooserTargetParams(state.qsGoal, state.qsTime);
    const step1Body = state.qsTime === "hist"
      ? `${g.varSummary} ${dict.qsBaselineOnlyNote}`
      : `${g.varSummary} ${dict.qsBaselineNote}`;
    const step2Body = tr("qsFutureLine", { pair: state.qsTime === "hist" ? params.exp : g.pairText, window: params.windowLabel });
    const step3Body = (dict.qsEnsembleByRole && dict.qsEnsembleByRole[state.qsRole]) || "";
    const keepInMind = (g.keepInMind && g.keepInMind[state.qsRole]) || "";

    outBox.innerHTML = `
      <div class="qs-result-head">
        <div>
          <div class="qs-result-kicker">${dict.qsChecklistKicker}</div>
          <div class="qs-result-title">${g.title} · <span class="mono">${g.varCode}</span></div>
        </div>
        <button type="button" class="primary-btn" onclick="applyQuickStartRecipe('${state.qsGoal}', '${params.exp}', '${params.tStart}', '${params.tEnd}')">${dict.qsBtnApply}</button>
      </div>
      <div class="qs-checklist-grid">
        <div class="qs-check-card">
          <div class="qs-check-title">${QS_ICONS.sliders}<span>${dict.qsStep1Title}</span></div>
          <div class="muted">${step1Body}</div>
        </div>
        <div class="qs-check-card">
          <div class="qs-check-title">${QS_ICONS.clockMini}<span>${dict.qsStep2Title}</span></div>
          <div class="muted">${step2Body}</div>
        </div>
        <div class="qs-check-card">
          <div class="qs-check-title">${QS_ICONS.layers}<span>${dict.qsStep3Title}</span></div>
          <div class="muted">${step3Body}</div>
        </div>
      </div>
      <div class="qs-keep-in-mind">
        ${QS_ICONS.info}
        <div><strong>${dict.qsKeepInMind}</strong> ${keepInMind}</div>
      </div>
    `;

    topicsGrid.innerHTML = QS_GOAL_ORDER.map(k => {
      const item = dict.qsGoals[k];
      const topic = (dict.qsTopics && dict.qsTopics[k]) || {};
      const defStart = item.defaultExp === "esm-hist" ? "1985-01-01" : (k === "drought" ? "2030-01-01" : (k === "polar" ? "2050-01-01" : "2070-01-01"));
      const defEnd = item.defaultExp === "esm-hist" ? "2014-12-31" : (k === "drought" ? "2060-12-31" : "2100-12-31");
      const realmWord = item.realmTag.split(" ")[0];
      const realmRest = item.realmTag.slice(realmWord.length);
      const cardTitle = topic.title || item.title;
      const cardDesc = topic.desc || item.desc;
      const cardWindow = topic.window || `${defStart.slice(0, 4)}–${defEnd.slice(0, 4)}`;
      const cardTip = topic.tip || (item.keepInMind && item.keepInMind.planner) || "";
      return `
        <article class="qs-topic-card" data-gloss-scope>
          <div class="stack-sm">
            <div class="qs-topic-head">
              <div class="qs-topic-title-wrap">
                <span class="qs-topic-icon">${QS_ICONS[k] || ""}</span>
                <h3 class="qs-topic-title">${cardTitle}</h3>
              </div>
              <span class="qs-realm-chip mono"><span class="table-gloss-term" tabindex="0" data-gloss-term="${realmWord}">${realmWord}</span>${realmRest}</span>
            </div>
            <p class="qs-topic-desc muted">${cardDesc}</p>
            <div class="qs-spec-box mono">
              <div class="qs-spec-row" title="${dict.qsVarLabel}">${QS_ICONS.code}<span class="table-gloss-term" tabindex="0" data-gloss-term="${item.varCode}">${item.varCode}</span></div>
              <div class="qs-spec-row" title="${dict.qsPairLabel}">${QS_ICONS.branch}<span>${item.pairText}</span></div>
              <div class="qs-spec-row">${QS_ICONS.clock}<span>${cardWindow}</span></div>
            </div>
            <div class="qs-keep-in-mind">
              ${QS_ICONS.info}
              <div><strong>${dict.qsKeepInMind}</strong> ${cardTip}</div>
            </div>
          </div>
          <button type="button" class="primary-btn qs-load-btn" onclick="applyQuickStartRecipe('${k}', '${item.defaultExp}', '${defStart}', '${defEnd}')">${dict.qsBtnLoadTopic}</button>
        </article>
      `;
    }).join("");

    const qsPanel = document.getElementById("panel-quickstart");
    if (qsPanel) annotateGlossaryTerms(qsPanel);
  }

  function applyQuickStartRecipe(goalKey, exp, tStart, tEnd) {
    const dict = getActiveDict();
    const g = dict.qsGoals && dict.qsGoals[goalKey];
    if (!g) return;

    const domainEl = document.getElementById("filter-domain");
    const expEl = document.getElementById("select-experiment");
    const gridEl = document.getElementById("select-grid");
    const startEl = document.getElementById("input-time-start");
    const endEl = document.getElementById("input-time-end");

    if (domainEl) domainEl.value = "all";
    if (expEl && exp) expEl.value = exp;
    if (gridEl) gridEl.value = "any";
    if (startEl && tStart) startEl.value = tStart;
    if (endEl && tEnd) endEl.value = tEnd;

    const foundVar = VARIABLES.find(v => v.rowKey === g.varKey);
    if (foundVar) state.selectedVar = foundVar;

    switchMainTab("explorer");
    renderVariablesTable();
    updateGeneratedCode();
    maybeAutoQuery();

    showQsToast(tr("qsToastLoaded", { title: g.title, varCode: g.varCode, exp }));
    const step02 = document.getElementById("step02-card");
    if (step02 && step02.scrollIntoView) {
      step02.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // --- Climate Preview Tab (Real CMIP7-AFT ΔT + Fixed 3D Globe) ---
  const previewCanvas = document.getElementById("preview-map");
  const pctx = previewCanvas ? previewCanvas.getContext("2d") : null;
  let prevOffCanvas = null;
  let prevOffCtx = null;
  let prevImgData = null;
  let prevInteract = { dragging: false, mode: null, lastX: 0, lastY: 0, downX: 0, downY: 0, startLon: 0, startLat: 0 };
  let prevGlideAnim = null;
  let prevSpinAnim = null;
  let prevPlayTimer = null;
  const decodedGridCache = new Map();
  let interpMapBuf = null;

  function warmingRgb(dt) {
    const stops = [
      [-1.5, [29, 78, 216]],
      [-0.4, [96, 165, 250]],
      [0.0, [244, 247, 251]],
      [0.8, [254, 240, 138]],
      [1.8, [250, 204, 21]],
      [3.0, [249, 115, 22]],
      [4.5, [220, 38, 38]],
      [6.2, [153, 27, 27]],
      [8.2, [69, 10, 10]]
    ];
    if (dt <= stops[0][0]) return stops[0][1];
    if (dt >= stops[stops.length - 1][0]) return stops[stops.length - 1][1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [v0, c0] = stops[i];
      const [v1, c1] = stops[i + 1];
      if (dt >= v0 && dt <= v1) {
        const f = (dt - v0) / (v1 - v0);
        return [
          Math.round(c0[0] + (c1[0] - c0[0]) * f),
          Math.round(c0[1] + (c1[1] - c0[1]) * f),
          Math.round(c0[2] + (c1[2] - c0[2]) * f)
        ];
      }
    }
    return stops[stops.length - 1][1];
  }

  function formatSignedDt(val) {
    if (!Number.isFinite(val)) return "—";
    const sign = val >= 0 ? "+" : "−";
    return `${sign}${Math.abs(val).toFixed(1)}\u00A0°C`;
  }

  function getPreviewPayload() {
    return window.CMIP7_WARMING_PREVIEW || null;
  }

  function decodePreviewGrid(b64, meta) {
    if (!b64 || typeof b64 !== "string") return null;
    if (decodedGridCache.has(b64)) return decodedGridCache.get(b64);
    const bin = atob(b64);
    const n = bin.length;
    const out = new Float32Array(n);
    const offset = (meta && typeof meta.offset === "number") ? meta.offset : -5.0;
    const scale = (meta && typeof meta.scale === "number") ? meta.scale : 0.1;
    for (let i = 0; i < n; i++) {
      out[i] = offset + bin.charCodeAt(i) * scale;
    }
    decodedGridCache.set(b64, out);
    return out;
  }

  function blendFloatArrays(a, b, t, scratchBuf) {
    if (!a && !b) return null;
    const src = a || b;
    const n = src.length;
    const out = (scratchBuf && scratchBuf !== a && scratchBuf !== b && scratchBuf.length === n)
      ? scratchBuf
      : new Float32Array(n);
    if (!b || t <= 0) {
      out.set(a);
      return out;
    }
    if (!a || t >= 1) {
      out.set(b);
      return out;
    }
    const omt = 1 - t;
    for (let i = 0; i < n; i++) {
      out[i] = a[i] * omt + b[i] * t;
    }
    return out;
  }

  function getActivePreviewData() {
    const data = getPreviewPayload();
    if (!data || !data.scenarios) return null;
    const scenObj = data.scenarios[state.previewScenario];
    if (!scenObj) return null;
    const meta = data.meta;

    if (state.previewMode === "year" && scenObj.timeline && scenObj.timeline.frames && scenObj.timeline.frames.length) {
      const years = meta.timelineYears || [];
      const frames = scenObj.timeline.frames;
      const gMeans = scenObj.timeline.globalMeans || [];
      const yr = Math.max(years[0], Math.min(years[years.length - 1], state.previewYear));

      let i0 = 0;
      let i1 = 0;
      let t = 0;
      for (let i = 0; i < years.length - 1; i++) {
        if (yr >= years[i] && yr <= years[i + 1]) {
          i0 = i;
          i1 = i + 1;
          t = (yr - years[i]) / (years[i + 1] - years[i]);
          break;
        }
      }
      if (yr >= years[years.length - 1]) {
        i0 = i1 = years.length - 1;
        t = 0;
      }

      const f0 = decodePreviewGrid(frames[i0], meta);
      const f1 = decodePreviewGrid(frames[i1], meta);
      interpMapBuf = blendFloatArrays(f0, f1, t, interpMapBuf);
      const gm = (gMeans[i0] || 0) * (1 - t) + (gMeans[i1] || 0) * t;

      const perModel = {};
      const pmMap = scenObj.timeline.perModel || {};
      Object.keys(pmMap).forEach(mid => {
        const arr = pmMap[mid];
        if (!Array.isArray(arr) || !arr.length) return;
        const m0 = decodePreviewGrid(arr[i0], meta);
        const m1 = decodePreviewGrid(arr[i1], meta);
        perModel[mid] = blendFloatArrays(m0, m1, t, null);
      });

      return {
        mean: interpMapBuf,
        globalMean: gm,
        perModel,
        label: tr("prevYearLabel", { yr: Math.round(yr) }),
        shortBadge: String(Math.round(yr)),
        models: scenObj.models || [],
        gridMeta: meta.grid,
        modelGridMeta: meta.modelGrid
      };
    }

    const winObj = scenObj.windows && scenObj.windows[state.previewWindow];
    if (!winObj || !winObj.mean) return null;
    const mean = decodePreviewGrid(winObj.mean, meta);
    const perModel = {};
    const pm = winObj.perModel || {};
    Object.keys(pm).forEach(mid => {
      perModel[mid] = decodePreviewGrid(pm[mid], meta);
    });
    const lbl = winObj.label || (state.previewWindow === "near" ? "2030–2050" : "2070–2100");
    return {
      mean,
      globalMean: winObj.globalMean,
      perModel,
      label: lbl,
      shortBadge: lbl,
      models: scenObj.models || [],
      gridMeta: meta.grid,
      modelGridMeta: meta.modelGrid
    };
  }

  function samplePreviewGrid(flatDegC, gridMeta, lon, lat) {
    if (!flatDegC || !flatDegC.length || !gridMeta) return NaN;
    const { lonStart, latStart, step, nLon, nLat } = gridMeta;
    let wrappedLon = ((lon + 180) % 360 + 360) % 360 - 180;
    let fx = (wrappedLon - lonStart) / step;
    if (fx < 0) fx += nLon;
    const x0 = Math.floor(fx) % nLon;
    const x1 = (x0 + 1) % nLon;
    const tx = fx - Math.floor(fx);

    const fy = Math.max(0, Math.min(nLat - 1.0001, (lat - latStart) / step));
    const y0 = Math.floor(fy);
    const y1 = Math.min(nLat - 1, y0 + 1);
    const ty = fy - y0;

    const v00 = flatDegC[y0 * nLon + x0];
    const v10 = flatDegC[y0 * nLon + x1];
    const v01 = flatDegC[y1 * nLon + x0];
    const v11 = flatDegC[y1 * nLon + x1];
    const top = v00 + (v10 - v00) * tx;
    const bot = v01 + (v11 - v01) * tx;
    return top + (bot - top) * ty;
  }

  function computeRegionalMeanDt(flatDegC, gridMeta, lonMin, latMin, lonMax, latMax) {
    if (!flatDegC || !flatDegC.length || !gridMeta) return NaN;
    const toRad = Math.PI / 180;
    const nLatSamples = Math.max(4, Math.min(28, Math.ceil((latMax - latMin) / 2.5)));
    const nLonSamples = Math.max(4, Math.min(36, Math.ceil((lonMax - lonMin) / 2.5)));
    let sumW = 0;
    let sumV = 0;
    for (let i = 0; i < nLatSamples; i++) {
      const lat = latMin + ((i + 0.5) / nLatSamples) * (latMax - latMin);
      const w = Math.max(0.02, Math.cos(lat * toRad));
      for (let j = 0; j < nLonSamples; j++) {
        const lon = lonMin + ((j + 0.5) / nLonSamples) * (lonMax - lonMin);
        const val = samplePreviewGrid(flatDegC, gridMeta, lon, lat);
        if (Number.isFinite(val)) {
          sumV += val * w;
          sumW += w;
        }
      }
    }
    return sumW > 0 ? sumV / sumW : NaN;
  }

  function centerPreviewGlobeOnBox(animate) {
    const tLon = (state.lonMin + state.lonMax) / 2;
    const tLat = Math.max(-78, Math.min(78, (state.latMin + state.latMax) / 2));
    if (!animate) {
      if (prevGlideAnim) { cancelAnimationFrame(prevGlideAnim); prevGlideAnim = null; }
      state.previewGlobeLon = tLon;
      state.previewGlobeLat = tLat;
      return;
    }
    if (prevGlideAnim) cancelAnimationFrame(prevGlideAnim);
    function stepGlide() {
      let dLon = tLon - state.previewGlobeLon;
      if (dLon > 180) dLon -= 360;
      if (dLon < -180) dLon += 360;
      const dLat = tLat - state.previewGlobeLat;
      state.previewGlobeLon = ((state.previewGlobeLon + dLon * 0.22 + 540) % 360) - 180;
      state.previewGlobeLat += dLat * 0.22;
      drawPreviewMap();
      if (Math.abs(dLon) > 0.35 || Math.abs(dLat) > 0.35) {
        prevGlideAnim = requestAnimationFrame(stepGlide);
      } else {
        state.previewGlobeLon = tLon;
        state.previewGlobeLat = tLat;
        prevGlideAnim = null;
        drawPreviewMap();
      }
    }
    prevGlideAnim = requestAnimationFrame(stepGlide);
  }

  function clampPreviewPan(W, H) {
    if (state.previewZoom <= 1.001) {
      state.previewZoom = 1;
      state.previewPanX = 0;
      state.previewPanY = 0;
      return;
    }
    const maxX = (W / 2) * (state.previewZoom - 1);
    const maxY = (H / 2) * (state.previewZoom - 1);
    state.previewPanX = Math.max(-maxX, Math.min(maxX, state.previewPanX));
    state.previewPanY = Math.max(-maxY, Math.min(maxY, state.previewPanY));
  }

  function getPreviewGlobeRadius(W, H) {
    const z3d = Math.max(1, Math.min(3.2, state.previewZoom));
    return Math.min(W, H) * 0.44 * z3d;
  }

  function previewZoomAt(factor, anchorSx, anchorSy) {
    if (!previewCanvas) return;
    const W = previewCanvas.width;
    const H = previewCanvas.height;
    const maxZ = state.previewView === "3d" ? 3.2 : 6;
    const newZ = Math.max(1, Math.min(maxZ, state.previewZoom * factor));
    if (Math.abs(newZ - state.previewZoom) < 1e-4) return;
    if (state.previewView === "2d") {
      const scale = newZ / state.previewZoom;
      const ax = Number.isFinite(anchorSx) ? anchorSx : W / 2;
      const ay = Number.isFinite(anchorSy) ? anchorSy : H / 2;
      state.previewPanX = ax - W / 2 - (ax - W / 2 - state.previewPanX) * scale;
      state.previewPanY = ay - H / 2 - (ay - H / 2 - state.previewPanY) * scale;
    }
    state.previewZoom = newZ;
    clampPreviewPan(W, H);
    drawPreviewMap();
  }

  function previewZoomStep(dir) {
    previewZoomAt(dir > 0 ? 1.35 : 1 / 1.35);
  }

  function previewResetView() {
    state.previewZoom = 1;
    state.previewPanX = 0;
    state.previewPanY = 0;
    if (state.previewView === "3d") {
      centerPreviewGlobeOnBox(true);
    } else {
      drawPreviewMap();
    }
  }

  function projPreviewNE(lon, lat, W, H, pad) {
    const usableW = W - pad * 2;
    const usableH = H - pad * 2;
    const [nx, ny] = neForward(lon, lat);
    const bx = W / 2 + nx * (usableW / 2);
    const by = H / 2 - ny * (usableH / 2);
    return [
      (bx - W / 2) * state.previewZoom + W / 2 + state.previewPanX,
      (by - H / 2) * state.previewZoom + H / 2 + state.previewPanY
    ];
  }

  function unprojPreviewNE(sx, sy, W, H, pad) {
    const bx = (sx - W / 2 - state.previewPanX) / state.previewZoom + W / 2;
    const by = (sy - H / 2 - state.previewPanY) / state.previewZoom + H / 2;
    const usableW = W - pad * 2;
    const usableH = H - pad * 2;
    const nx = (bx - W / 2) / (usableW / 2);
    const ny = -(by - H / 2) / (usableH / 2);
    if (Math.abs(ny) > 1) return null;
    const x = nx * NE_MAX_X;
    const y = ny * NE_MAX_Y;
    let phi = y;
    for (let i = 0; i < 10; i++) {
      const p2 = phi * phi, p4 = p2 * p2;
      const f = phi * (B0 + p2 * (B1 + p4 * (B2 + p2 * (B3 + p2 * B4)))) - y;
      const df = B0 + p2 * (3 * B1 + p4 * (7 * B2 + p2 * (9 * B3 + 11 * p2 * B4)));
      phi -= f / df;
      if (Math.abs(f) < 1e-8) break;
    }
    const p2 = phi * phi, p4 = p2 * p2;
    const lam = x / (A0 + p2 * (A1 + p2 * (A2 + p4 * (A3 + p2 * A4))));
    if (Math.abs(lam) > Math.PI + 1e-4) return null;
    return { lon: (lam * 180) / Math.PI, lat: (phi * 180) / Math.PI };
  }

  function projPreviewOrtho(lon, lat, lon0, lat0, cx, cy, R) {
    const toRad = Math.PI / 180;
    const lam = lon * toRad, phi = lat * toRad;
    const lam0 = lon0 * toRad, phi0 = lat0 * toRad;
    const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
    const cosPhi0 = Math.cos(phi0), sinPhi0 = Math.sin(phi0);
    const dLam = lam - lam0;
    const cosC = sinPhi0 * sinPhi + cosPhi0 * cosPhi * Math.cos(dLam);
    return [
      cx + R * cosPhi * Math.sin(dLam),
      cy - R * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * Math.cos(dLam)),
      cosC
    ];
  }

  function unprojPreviewOrtho(sx, sy, lon0, lat0, cx, cy, R) {
    const nx = (sx - cx) / R;
    const ny = (cy - sy) / R;
    const rho2 = nx * nx + ny * ny;
    if (rho2 > 1) return null;
    const rho = Math.sqrt(rho2);
    const cosC = Math.sqrt(Math.max(0, 1 - rho2));
    const sinC = rho;
    const toRad = Math.PI / 180;
    const lam0 = lon0 * toRad;
    const phi0 = lat0 * toRad;
    const sinPhi0 = Math.sin(phi0);
    const cosPhi0 = Math.cos(phi0);
    const phi = rho < 1e-6 ? phi0 : Math.asin(Math.max(-1, Math.min(1, cosC * sinPhi0 + (ny * sinC * cosPhi0) / rho)));
    const lam = lam0 + Math.atan2(nx * sinC, rho * cosPhi0 * cosC - ny * sinPhi0 * sinC);
    return {
      lon: (((lam * 180) / Math.PI + 540) % 360) - 180,
      lat: (phi * 180) / Math.PI
    };
  }

  function getPreviewPad(W) {
    return W < 800 ? 8 : 20;
  }

  function syncPreviewCanvasSize() {
    if (!previewCanvas) return;
    const isNarrow = window.innerWidth <= 680;
    const targetW = isNarrow ? (state.previewView === "3d" ? 640 : 720) : 960;
    const targetH = isNarrow ? (state.previewView === "3d" ? 580 : 440) : 500;
    if (previewCanvas.width !== targetW || previewCanvas.height !== targetH) {
      previewCanvas.width = targetW;
      previewCanvas.height = targetH;
      prevOffCanvas = null;
      clampPreviewPan(targetW, targetH);
    }
  }

  function drawPreviewMap(precomputedActive) {
    if (!previewCanvas || !pctx) return;
    syncPreviewCanvasSize();
    const active = precomputedActive || getActivePreviewData();
    const W = previewCanvas.width;
    const H = previewCanvas.height;
    const isLight = document.documentElement.classList.contains("light");
    const opEl = document.getElementById("preview-opacity");
    const opacity = opEl ? Number(opEl.value) / 100 : 0.9;

    const meanGrid = active && active.mean;
    const gridMeta = active && active.gridMeta;

    pctx.clearRect(0, 0, W, H);
    pctx.fillStyle = isLight ? "#eaf0f8" : "#040c26";
    pctx.fillRect(0, 0, W, H);

    const offW = Math.round(W / 2);
    const offH = Math.round(H / 2);
    if (!prevOffCanvas || prevOffCanvas.width !== offW || prevOffCanvas.height !== offH) {
      prevOffCanvas = document.createElement("canvas");
      prevOffCanvas.width = offW;
      prevOffCanvas.height = offH;
      prevOffCtx = prevOffCanvas.getContext("2d");
      prevImgData = prevOffCtx.createImageData(offW, offH);
    }
    const buf = prevImgData.data;
    buf.fill(0);

    const alphaByte = Math.round(opacity * 255);
    const baseOcean = isLight ? [219, 232, 248] : [8, 22, 58];

    if (state.previewView === "2d") {
      clampPreviewPan(W, H);
      const padFull = getPreviewPad(W);
      const pad = padFull * (offW / W);
      const usableW = offW - pad * 2;
      const usableH = offH - pad * 2;
      const z = state.previewZoom;
      const panXOff = state.previewPanX * (offW / W);
      const panYOff = state.previewPanY * (offH / H);

      for (let py = 0; py < offH; py++) {
        const ny = -(py + 0.5 - offH / 2 - panYOff) / (z * (usableH / 2));
        if (Math.abs(ny) > 1) continue;
        // Solve phi once per scanline for blazing speed even when zoomed!
        const yVal = ny * NE_MAX_Y;
        let phi = yVal;
        for (let k = 0; k < 8; k++) {
          const p2 = phi * phi, p4 = p2 * p2;
          const f = phi * (B0 + p2 * (B1 + p4 * (B2 + p2 * (B3 + p2 * B4)))) - yVal;
          const df = B0 + p2 * (3 * B1 + p4 * (7 * B2 + p2 * (9 * B3 + 11 * p2 * B4)));
          phi -= f / df;
          if (Math.abs(f) < 1e-7) break;
        }
        const p2 = phi * phi, p4 = p2 * p2;
        const xFactor = A0 + p2 * (A1 + p2 * (A2 + p4 * (A3 + p2 * A4)));
        const lat = (phi * 180) / Math.PI;

        for (let px = 0; px < offW; px++) {
          const nx = (px + 0.5 - offW / 2 - panXOff) / (z * (usableW / 2));
          const lam = (nx * NE_MAX_X) / xFactor;
          if (Math.abs(lam) > Math.PI) continue;
          const lon = (lam * 180) / Math.PI;
          const idx = (py * offW + px) * 4;
          if (meanGrid && meanGrid.length) {
            const dt = samplePreviewGrid(meanGrid, gridMeta, lon, lat);
            const [r, g, b] = warmingRgb(dt);
            buf[idx] = Math.round(baseOcean[0] * (1 - opacity) + r * opacity);
            buf[idx + 1] = Math.round(baseOcean[1] * (1 - opacity) + g * opacity);
            buf[idx + 2] = Math.round(baseOcean[2] * (1 - opacity) + b * opacity);
            buf[idx + 3] = 255;
          } else {
            buf[idx] = baseOcean[0]; buf[idx + 1] = baseOcean[1]; buf[idx + 2] = baseOcean[2]; buf[idx + 3] = 255;
          }
        }
      }

      prevOffCtx.putImageData(prevImgData, 0, 0);
      pctx.save();
      pctx.imageSmoothingEnabled = true;
      pctx.drawImage(prevOffCanvas, 0, 0, W, H);
      pctx.restore();

      // Subtle 30° major graticule
      pctx.strokeStyle = isLight ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.16)";
      pctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        pctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 10) {
          const [x, y] = projPreviewNE(lon, lat, W, H, padFull);
          if (lon === -180) pctx.moveTo(x, y); else pctx.lineTo(x, y);
        }
        pctx.stroke();
      }
      for (let lon = -150; lon <= 150; lon += 30) {
        pctx.beginPath();
        for (let lat = -85; lat <= 85; lat += 5) {
          const [x, y] = projPreviewNE(lon, lat, W, H, padFull);
          if (lat === -85) pctx.moveTo(x, y); else pctx.lineTo(x, y);
        }
        pctx.stroke();
      }

      // Crisp 1:50m Coastlines & Borders
      pctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.78)" : "rgba(248, 250, 252, 0.8)";
      pctx.lineWidth = z > 2 ? 1.15 : 0.9;
      for (const c of WORLD.countries) {
        for (const poly of c.g) {
          const ring = poly[0];
          if (!ring || ring.length < 3) continue;
          pctx.beginPath();
          for (let i = 0; i < ring.length; i++) {
            const [x, y] = projPreviewNE(ring[i][0], ring[i][1], W, H, padFull);
            if (i === 0) pctx.moveTo(x, y); else pctx.lineTo(x, y);
          }
          pctx.closePath();
          pctx.stroke();
        }
      }

      // Outer Natural Earth silhouette frame
      pctx.strokeStyle = isLight ? "rgba(15,23,42,0.4)" : "rgba(51,214,238,0.4)";
      pctx.lineWidth = 1.2;
      pctx.beginPath();
      for (let lat = -90; lat <= 90; lat += 4) {
        const [x, y] = projPreviewNE(-180, lat, W, H, padFull);
        if (lat === -90) pctx.moveTo(x, y); else pctx.lineTo(x, y);
      }
      for (let lat = 90; lat >= -90; lat -= 4) {
        const [x, y] = projPreviewNE(180, lat, W, H, padFull);
        pctx.lineTo(x, y);
      }
      pctx.closePath();
      pctx.stroke();

      // Active Study Box (for Global selection, highlight outer rim cleanly without white veil)
      const isGlobalBox = state.lonMin <= -179 && state.lonMax >= 179 && state.latMin <= -89 && state.latMax >= 89;
      pctx.save();
      pctx.beginPath();
      const sLon = Math.max(1, (state.lonMax - state.lonMin) / 24);
      const sLat = Math.max(1, (state.latMax - state.latMin) / 24);
      for (let x = state.lonMin; x <= state.lonMax; x += sLon) {
        const [px, py] = projPreviewNE(x, state.latMax, W, H, padFull);
        if (x === state.lonMin) pctx.moveTo(px, py); else pctx.lineTo(px, py);
      }
      for (let y = state.latMax; y >= state.latMin; y -= sLat) {
        const [px, py] = projPreviewNE(state.lonMax, y, W, H, padFull);
        pctx.lineTo(px, py);
      }
      for (let x = state.lonMax; x >= state.lonMin; x -= sLon) {
        const [px, py] = projPreviewNE(x, state.latMin, W, H, padFull);
        pctx.lineTo(px, py);
      }
      for (let y = state.latMin; y <= state.latMax; y += sLat) {
        const [px, py] = projPreviewNE(state.lonMin, y, W, H, padFull);
        pctx.lineTo(px, py);
      }
      pctx.closePath();
      if (!isGlobalBox) {
        pctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        pctx.fill();
      }
      pctx.strokeStyle = isLight ? "#030b33" : "#ffffff";
      pctx.lineWidth = isGlobalBox ? 2.6 : 3.2;
      pctx.stroke();
      pctx.strokeStyle = "#ffc21a";
      pctx.lineWidth = 1.6;
      pctx.stroke();
      pctx.restore();
    } else {
      // FIXED HIGH-CONTRAST 3D ORTHOGRAPHIC GLOBE (Zoomable radius, opt-in spin!)
      const cxOff = offW / 2;
      const cyOff = offH / 2;
      const rOff = getPreviewGlobeRadius(offW, offH);
      const toRad = Math.PI / 180;
      const lam0 = state.previewGlobeLon * toRad;
      const phi0 = state.previewGlobeLat * toRad;
      const sinPhi0 = Math.sin(phi0);
      const cosPhi0 = Math.cos(phi0);

      for (let py = 0; py < offH; py++) {
        const ny = (cyOff - (py + 0.5)) / rOff;
        const ny2 = ny * ny;
        if (ny2 > 1) continue;
        for (let px = 0; px < offW; px++) {
          const nx = ((px + 0.5) - cxOff) / rOff;
          const rho2 = nx * nx + ny2;
          if (rho2 > 1) continue;
          const rho = Math.sqrt(rho2);
          const cosC = Math.sqrt(Math.max(0, 1 - rho2));
          const sinC = rho;
          const phi = rho < 1e-6 ? phi0 : Math.asin(Math.max(-1, Math.min(1, cosC * sinPhi0 + (ny * sinC * cosPhi0) / rho)));
          const lam = lam0 + Math.atan2(nx * sinC, rho * cosPhi0 * cosC - ny * sinPhi0 * sinC);
          const lat = (phi * 180) / Math.PI;
          const lon = (((lam * 180) / Math.PI + 540) % 360) - 180;

          const idx = (py * offW + px) * 4;
          // Subtle spherical depth lighting without washing out colors!
          const shade = 0.84 + 0.16 * cosC;
          if (meanGrid && meanGrid.length) {
            const dt = samplePreviewGrid(meanGrid, gridMeta, lon, lat);
            const [r, g, b] = warmingRgb(dt);
            const mr = baseOcean[0] * (1 - opacity) + r * opacity;
            const mg = baseOcean[1] * (1 - opacity) + g * opacity;
            const mb = baseOcean[2] * (1 - opacity) + b * opacity;
            buf[idx] = Math.round(mr * shade);
            buf[idx + 1] = Math.round(mg * shade);
            buf[idx + 2] = Math.round(mb * shade);
            buf[idx + 3] = 255;
          } else {
            buf[idx] = Math.round(baseOcean[0] * shade);
            buf[idx + 1] = Math.round(baseOcean[1] * shade);
            buf[idx + 2] = Math.round(baseOcean[2] * shade);
            buf[idx + 3] = 255;
          }
        }
      }

      const cx = W / 2;
      const cy = H / 2;
      const R = getPreviewGlobeRadius(W, H);

      // Subtle atmospheric backdrop ring
      const halo = pctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.1);
      halo.addColorStop(0, isLight ? "rgba(10,36,102,0.18)" : "rgba(51,214,238,0.28)");
      halo.addColorStop(1, "rgba(51,214,238,0)");
      pctx.fillStyle = halo;
      pctx.beginPath();
      pctx.arc(cx, cy, R * 1.1, 0, Math.PI * 2);
      pctx.fill();

      prevOffCtx.putImageData(prevImgData, 0, 0);
      pctx.save();
      pctx.beginPath();
      pctx.arc(cx, cy, R, 0, Math.PI * 2);
      pctx.clip();
      pctx.imageSmoothingEnabled = true;
      pctx.drawImage(prevOffCanvas, 0, 0, W, H);

      // Subtle 30° spherical graticule
      pctx.strokeStyle = isLight ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.18)";
      pctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        pctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const [x, y, vis] = projPreviewOrtho(lon, lat, state.previewGlobeLon, state.previewGlobeLat, cx, cy, R);
          if (vis > 0) { if (!started) { pctx.moveTo(x, y); started = true; } else pctx.lineTo(x, y); }
          else started = false;
        }
        pctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        pctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const [x, y, vis] = projPreviewOrtho(lon, lat, state.previewGlobeLon, state.previewGlobeLat, cx, cy, R);
          if (vis > 0) { if (!started) { pctx.moveTo(x, y); started = true; } else pctx.lineTo(x, y); }
          else started = false;
        }
        pctx.stroke();
      }

      // Crisp 1:50m Real Coastlines on 3D Sphere (stepped lightly for 60fps drag)
      pctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.8)" : "rgba(248, 250, 252, 0.82)";
      pctx.lineWidth = state.previewZoom > 1.8 ? 1.15 : 0.95;
      for (const c of WORLD.countries) {
        // Quick hemisphere visibility test on country centroid
        const cLon = (c.b[0] + c.b[2]) / 2;
        const cLat = (c.b[1] + c.b[3]) / 2;
        const [, , cVis] = projPreviewOrtho(cLon, cLat, state.previewGlobeLon, state.previewGlobeLat, cx, cy, R);
        const span = Math.max(c.b[2] - c.b[0], c.b[3] - c.b[1]);
        if (cVis < -0.35 && span < 40) continue;
        for (const poly of c.g) {
          const ring = poly[0];
          if (!ring || ring.length < 3) continue;
          const stride = state.previewZoom > 1.8 ? 1 : (ring.length > 160 ? 3 : (ring.length > 60 ? 2 : 1));
          pctx.beginPath();
          let started = false;
          for (let i = 0; i < ring.length; i += stride) {
            const [x, y, vis] = projPreviewOrtho(ring[i][0], ring[i][1], state.previewGlobeLon, state.previewGlobeLat, cx, cy, R);
            if (vis > -0.02) {
              if (!started) { pctx.moveTo(x, y); started = true; } else pctx.lineTo(x, y);
            } else started = false;
          }
          pctx.stroke();
        }
      }

      // Active Study Box wrapped cleanly onto 3D sphere (for Global, highlight sphere rim instead of ±180° seam)
      const isGlobalBox3D = state.lonMin <= -179 && state.lonMax >= 179 && state.latMin <= -89 && state.latMax >= 89;
      if (!isGlobalBox3D) {
        const boxPts = [];
        const bStepLon = Math.max(2, (state.lonMax - state.lonMin) / 28);
        const bStepLat = Math.max(2, (state.latMax - state.latMin) / 28);
        for (let x = state.lonMin; x <= state.lonMax; x += bStepLon) boxPts.push([x, state.latMax]);
        for (let y = state.latMax; y >= state.latMin; y -= bStepLat) boxPts.push([state.lonMax, y]);
        for (let x = state.lonMax; x >= state.lonMin; x -= bStepLon) boxPts.push([x, state.latMin]);
        for (let y = state.latMin; y <= state.latMax; y += bStepLat) boxPts.push([state.lonMin, y]);
        boxPts.push([state.lonMin, state.latMax]);

        pctx.beginPath();
        let bStarted = false;
        for (const [bx, by] of boxPts) {
          const [px, py, vis] = projPreviewOrtho(bx, by, state.previewGlobeLon, state.previewGlobeLat, cx, cy, R);
          if (vis > 0) { if (!bStarted) { pctx.moveTo(px, py); bStarted = true; } else pctx.lineTo(px, py); }
          else bStarted = false;
        }
        pctx.strokeStyle = isLight ? "#030b33" : "#ffffff";
        pctx.lineWidth = 3.4;
        pctx.stroke();
        pctx.strokeStyle = "#ffc21a";
        pctx.lineWidth = 1.7;
        pctx.stroke();
      }
      pctx.restore();

      // Clean outer sphere rim (gold highlight when Global is selected)
      pctx.strokeStyle = isGlobalBox3D ? "#ffc21a" : (isLight ? "rgba(10,36,102,0.55)" : "rgba(51,214,238,0.65)");
      pctx.lineWidth = isGlobalBox3D ? 2.2 : 1.5;
      pctx.beginPath();
      pctx.arc(cx, cy, R, 0, Math.PI * 2);
      pctx.stroke();
    }
  }

  function getPreviewDefaultHud() {
    const mobile = window.innerWidth <= 680;
    if (state.previewView === "3d") return tr(mobile ? "prevHud3DMobile" : "prevHud3D");
    return tr(mobile ? "prevHud2DMobile" : "prevHud2D");
  }

  function renderPreviewPanel() {
    const wrap = document.querySelector(".preview-map-wrap");
    if (wrap) wrap.classList.toggle("mode-3d", state.previewView === "3d");

    document.getElementById("prev-view-2d")?.classList.toggle("active", state.previewView === "2d");
    document.getElementById("prev-view-3d")?.classList.toggle("active", state.previewView === "3d");
    document.getElementById("prev-scen-vl")?.classList.toggle("active", state.previewScenario === "scen7-vl");
    document.getElementById("prev-scen-m")?.classList.toggle("active", state.previewScenario === "scen7-m");
    document.getElementById("prev-scen-h")?.classList.toggle("active", state.previewScenario === "scen7-h");
    document.getElementById("prev-win-near")?.classList.toggle("active", state.previewMode === "window" && state.previewWindow === "near");
    document.getElementById("prev-win-late")?.classList.toggle("active", state.previewMode === "window" && state.previewWindow === "late");

    const spinWrap = document.getElementById("prev-spin-wrap");
    if (spinWrap) spinWrap.classList.toggle("hidden", state.previewView !== "3d");
    const spinChk = document.getElementById("prev-spin-chk");
    if (spinChk) spinChk.checked = state.previewSpin;

    const playIcon = document.getElementById("prev-play-icon");
    const playLabel = document.getElementById("prev-play-label");
    if (playIcon) playIcon.textContent = state.previewPlaying ? "⏸" : "▶";
    if (playLabel) playLabel.textContent = state.previewPlaying ? tr("prevPause") : tr("prevPlay");
    const speedBtn = document.getElementById("prev-speed-btn");
    if (speedBtn) speedBtn.textContent = `${state.previewSpeed}×`;

    const sliderEl = document.getElementById("prev-year-slider");
    if (sliderEl) {
      sliderEl.value = state.previewMode === "year"
        ? String(state.previewYear)
        : (state.previewWindow === "near" ? "2040" : "2085");
    }

    const hud = document.getElementById("preview-hud");
    if (hud && !prevInteract.dragging) hud.textContent = getPreviewDefaultHud();

    const active = getActivePreviewData();
    drawPreviewMap(active);
    const pill = document.getElementById("prev-region-pill");
    if (pill) pill.textContent = trRegion(state.regionName);

    const coordsEl = document.getElementById("prev-stat-coords");
    if (coordsEl) {
      const fmt = state.coordFormat || "signed";
      if (fmt === "cardinal") {
        coordsEl.textContent = `[${formatCoordDisplay(state.latMin, "lat", "cardinal")}..${formatCoordDisplay(state.latMax, "lat", "cardinal")}, ${formatCoordDisplay(state.lonMin, "lon", "cardinal")}..${formatCoordDisplay(state.lonMax, "lon", "cardinal")}]`;
      } else if (fmt === "lon360") {
        const [w360, e360] = toLon360Pair(state.lonMin, state.lonMax);
        coordsEl.textContent = `[${state.latMin}°..${state.latMax}°, ${w360}°..${e360}°]`;
      } else {
        coordsEl.textContent = `[${state.latMin}°..${state.latMax}°, ${state.lonMin}°..${state.lonMax}°]`;
      }
    }

    const yearBadge = document.getElementById("prev-year-badge");
    const scenTag = document.getElementById("prev-stat-scen");
    const meanEl = document.getElementById("prev-stat-mean");
    const globEl = document.getElementById("prev-stat-global");
    const rangeEl = document.getElementById("prev-stat-range");
    const barsEl = document.getElementById("prev-models-bars");
    const cntEl = document.getElementById("prev-models-count");
    const footEl = document.getElementById("prev-meta-foot");
    const attribEl = document.getElementById("preview-attrib");

    if (!active || !active.mean || !active.mean.length) {
      if (meanEl) meanEl.textContent = "—";
      if (barsEl) barsEl.innerHTML = "";
      return;
    }

    if (yearBadge) yearBadge.textContent = active.shortBadge;
    if (scenTag) {
      scenTag.innerHTML = `<span class="table-gloss-term" tabindex="0" data-gloss-term="${state.previewScenario}">${state.previewScenario}</span> · ${active.label}`;
    }

    const regMean = computeRegionalMeanDt(active.mean, active.gridMeta, state.lonMin, state.latMin, state.lonMax, state.latMax);
    if (meanEl) meanEl.textContent = formatSignedDt(regMean);
    if (globEl) globEl.textContent = tr("prevGlobalMean", { val: formatSignedDt(active.globalMean) });

    const models = (active.models || []).map(m => {
      const mArr = active.perModel && active.perModel[m.id];
      const mVal = mArr ? computeRegionalMeanDt(mArr, active.modelGridMeta, state.lonMin, state.latMin, state.lonMax, state.latMax) : regMean;
      return { id: m.id, variant: m.scenVariant || m.histVariant || "", val: mVal };
    }).sort((a, b) => b.val - a.val);

    if (cntEl) cntEl.textContent = `${models.length}`;
    if (attribEl) attribEl.textContent = tr("prevAttrib", { n: models.length });
    if (footEl) footEl.textContent = tr("prevMetaFoot", { n: models.length });

    if (rangeEl) {
      if (models.length > 1) {
        const vals = models.map(m => m.val).filter(Number.isFinite);
        const mn = Math.min(...vals);
        const mx = Math.max(...vals);
        rangeEl.textContent = tr("prevRangeMulti", { min: formatSignedDt(mn), max: formatSignedDt(mx), n: models.length });
      } else if (models.length === 1) {
        rangeEl.textContent = tr("prevRangeSingle", { model: models[0].id });
      }
    }

    if (barsEl) {
      const maxBar = Math.max(6, ...models.map(m => Math.abs(m.val || 0)));
      barsEl.innerHTML = models.map(m => {
        const pct = Math.max(4, Math.min(100, (Math.max(0, m.val) / maxBar) * 100));
        const [r, g, b] = warmingRgb(m.val);
        return `
          <div class="prev-model-row">
            <span class="prev-model-name mono table-gloss-term" tabindex="0" data-gloss-term="${m.id}">${m.id}</span>
            <div class="prev-model-track">
              <div class="prev-model-fill" style="width:${pct.toFixed(1)}%;background:rgb(${r},${g},${b});"></div>
            </div>
            <span class="prev-model-val mono">${formatSignedDt(m.val)}</span>
          </div>
        `;
      }).join("");
    }
  }

  function stopPreviewSpin() {
    state.previewSpin = false;
    if (prevSpinAnim) { cancelAnimationFrame(prevSpinAnim); prevSpinAnim = null; }
    const chk = document.getElementById("prev-spin-chk");
    if (chk) chk.checked = false;
  }

  function togglePreviewSpin(enabled) {
    state.previewSpin = !!enabled && state.previewView === "3d";
    if (!state.previewSpin) {
      if (prevSpinAnim) { cancelAnimationFrame(prevSpinAnim); prevSpinAnim = null; }
      return;
    }
    if (prevGlideAnim) { cancelAnimationFrame(prevGlideAnim); prevGlideAnim = null; }
    function stepSpin() {
      if (!state.previewSpin || state.previewView !== "3d") {
        prevSpinAnim = null;
        return;
      }
      if (!prevInteract.dragging && !prevGlideAnim) {
        state.previewGlobeLon = ((state.previewGlobeLon + 0.22 + 540) % 360) - 180;
        drawPreviewMap();
      }
      prevSpinAnim = requestAnimationFrame(stepSpin);
    }
    if (!prevSpinAnim) prevSpinAnim = requestAnimationFrame(stepSpin);
  }

  function stopPreviewPlayback() {
    state.previewPlaying = false;
    if (prevPlayTimer) { clearInterval(prevPlayTimer); prevPlayTimer = null; }
    const playIcon = document.getElementById("prev-play-icon");
    const playLabel = document.getElementById("prev-play-label");
    if (playIcon) playIcon.textContent = "▶";
    if (playLabel) playLabel.textContent = tr("prevPlay");
  }

  function startPreviewPlaybackTimer() {
    if (prevPlayTimer) clearInterval(prevPlayTimer);
    const ms = state.previewSpeed === 2 ? 95 : 190;
    prevPlayTimer = setInterval(() => {
      if (!state.previewPlaying) {
        stopPreviewPlayback();
        return;
      }
      state.previewYear = state.previewYear >= 2100 ? 2025 : state.previewYear + 1;
      renderPreviewPanel();
    }, ms);
  }

  function togglePreviewPlay() {
    if (state.previewPlaying) {
      stopPreviewPlayback();
      return;
    }
    if (state.previewMode !== "year" || state.previewYear >= 2100) {
      state.previewYear = 2025;
    }
    state.previewMode = "year";
    state.previewPlaying = true;
    renderPreviewPanel();
    startPreviewPlaybackTimer();
  }

  function cyclePreviewSpeed() {
    state.previewSpeed = state.previewSpeed === 1 ? 2 : 1;
    const speedBtn = document.getElementById("prev-speed-btn");
    if (speedBtn) speedBtn.textContent = `${state.previewSpeed}×`;
    if (state.previewPlaying) startPreviewPlaybackTimer();
  }

  function onPreviewYearSlide(val) {
    stopPreviewPlayback();
    state.previewMode = "year";
    state.previewYear = Math.max(2025, Math.min(2100, parseInt(val, 10) || 2085));
    renderPreviewPanel();
  }

  function setPreviewView(mode) {
    state.previewView = mode === "3d" ? "3d" : "2d";
    state.previewPanX = 0;
    state.previewPanY = 0;
    if (state.previewView !== "3d") {
      stopPreviewSpin();
    } else {
      state.previewZoom = Math.min(3.2, state.previewZoom);
      centerPreviewGlobeOnBox(false);
    }
    renderPreviewPanel();
  }

  function setPreviewScenario(scen) {
    state.previewScenario = scen;
    renderPreviewPanel();
  }

  function setPreviewWindow(win) {
    stopPreviewPlayback();
    state.previewMode = "window";
    state.previewWindow = win === "near" ? "near" : "late";
    renderPreviewPanel();
  }

  function selectPreviewCountry(country) {
    if (!country) return;
    const [bMinLon, bMinLat, bMaxLon, bMaxLat] = getPrimaryCountryBounds(country);
    const trimmed = bMinLon !== country.b[0] || bMaxLon !== country.b[2] || bMinLat !== country.b[1] || bMaxLat !== country.b[3];
    state.regionName = country.n;
    state.regionTrimmed = trimmed;
    state.lonMin = Math.max(-180, Math.floor(bMinLon * 2) / 2);
    state.lonMax = Math.min(180, Math.ceil(bMaxLon * 2) / 2);
    state.latMin = Math.max(-90, Math.floor(bMinLat * 2) / 2);
    state.latMax = Math.min(90, Math.ceil(bMaxLat * 2) / 2);
    syncInputs();
    analyzeSelectedArea();
    renderVariablesTable();
    updateGeneratedCode();
    if (state.previewView === "3d") {
      renderPreviewPanel();
      centerPreviewGlobeOnBox(true);
    } else {
      renderPreviewPanel();
    }
  }

  function applyPreviewPreset(name, latMin, latMax, lonMin, lonMax) {
    state.regionName = name;
    state.regionTrimmed = false;
    state.latMin = latMin;
    state.latMax = latMax;
    state.lonMin = lonMin;
    state.lonMax = lonMax;
    syncInputs();
    analyzeSelectedArea();
    renderVariablesTable();
    updateGeneratedCode();
    if (state.previewView === "3d") {
      renderPreviewPanel();
      centerPreviewGlobeOnBox(true);
    } else {
      renderPreviewPanel();
    }
  }

  function openPreviewInExplorer() {
    stopPreviewPlayback();
    stopPreviewSpin();
    const expEl = document.getElementById("select-experiment");
    const gridEl = document.getElementById("select-grid");
    const domainEl = document.getElementById("filter-domain");
    const startEl = document.getElementById("input-time-start");
    const endEl = document.getElementById("input-time-end");

    if (domainEl) domainEl.value = "all";
    if (expEl) expEl.value = state.previewScenario;
    if (gridEl) gridEl.value = "any";

    let tStart, tEnd, winTxt;
    if (state.previewMode === "year") {
      const y0 = Math.max(2022, state.previewYear - 5);
      const y1 = Math.min(2100, state.previewYear + 5);
      tStart = `${y0}-01-01`;
      tEnd = `${y1}-12-31`;
      winTxt = `${y0}–${y1}`;
    } else {
      tStart = state.previewWindow === "near" ? "2030-01-01" : "2070-01-01";
      tEnd = state.previewWindow === "near" ? "2050-12-31" : "2100-12-31";
      winTxt = state.previewWindow === "near" ? "2030–2050" : "2070–2100";
    }
    if (startEl) startEl.value = tStart;
    if (endEl) endEl.value = tEnd;

    const tasVar = VARIABLES.find(v => v.rowKey === "tas");
    if (tasVar) state.selectedVar = tasVar;

    switchMainTab("explorer");
    refreshAll();
    maybeAutoQuery();
    showQsToast(tr("prevToastLoaded", {
      region: trRegion(state.regionName),
      scen: state.previewScenario,
      window: winTxt
    }));
    const step02 = document.getElementById("step02-card");
    if (step02 && step02.scrollIntoView) step02.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (previewCanvas) {
    const prevTouchPts = new Map();
    let prevPinchDist = 0;

    let prevResizeTimer = null;
    window.addEventListener("resize", () => {
      if (prevResizeTimer) clearTimeout(prevResizeTimer);
      prevResizeTimer = setTimeout(() => {
        syncPreviewCanvasSize();
        drawPreviewMap();
      }, 120);
    }, { passive: true });

    previewCanvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = previewCanvas.getBoundingClientRect();
      const sx = (e.clientX - r.left) * (previewCanvas.width / r.width);
      const sy = (e.clientY - r.top) * (previewCanvas.height / r.height);
      const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
      previewZoomAt(factor, sx, sy);
    }, { passive: false });

    previewCanvas.addEventListener("contextmenu", (e) => {
      if (state.previewView === "2d" && state.previewZoom > 1) e.preventDefault();
    });

    previewCanvas.addEventListener("pointerdown", (e) => {
      const r = previewCanvas.getBoundingClientRect();
      const sx = (e.clientX - r.left) * (previewCanvas.width / r.width);
      const sy = (e.clientY - r.top) * (previewCanvas.height / r.height);
      prevTouchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (prevTouchPts.size === 2) {
        const pts = Array.from(prevTouchPts.values());
        prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        prevInteract = { dragging: true, mode: "pinch", lastX: 0, lastY: 0, downX: 0, downY: 0 };
        previewCanvas.setPointerCapture(e.pointerId);
        return;
      }

      if (state.previewView === "3d") {
        if (prevGlideAnim) { cancelAnimationFrame(prevGlideAnim); prevGlideAnim = null; }
        prevInteract = { dragging: true, mode: "3d", lastX: e.clientX, lastY: e.clientY, downX: e.clientX, downY: e.clientY, startLon: 0, startLat: 0 };
      } else if ((e.shiftKey || e.button === 1 || e.button === 2) && state.previewZoom > 1) {
        prevInteract = {
          dragging: true,
          mode: "2d-pan",
          lastX: e.clientX,
          lastY: e.clientY,
          downX: e.clientX,
          downY: e.clientY,
          startPanX: state.previewPanX,
          startPanY: state.previewPanY
        };
        previewCanvas.style.cursor = "grabbing";
      } else {
        const g = unprojPreviewNE(sx, sy, previewCanvas.width, previewCanvas.height, getPreviewPad(previewCanvas.width));
        if (!g) return;
        prevInteract = { dragging: true, mode: "2d", lastX: e.clientX, lastY: e.clientY, downX: e.clientX, downY: e.clientY, startLon: Math.round(g.lon), startLat: Math.round(g.lat) };
      }
      previewCanvas.setPointerCapture(e.pointerId);
    });

    previewCanvas.addEventListener("pointermove", (e) => {
      const r = previewCanvas.getBoundingClientRect();
      const sx = (e.clientX - r.left) * (previewCanvas.width / r.width);
      const sy = (e.clientY - r.top) * (previewCanvas.height / r.height);

      if (prevTouchPts.has(e.pointerId)) {
        prevTouchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (prevInteract.dragging && prevInteract.mode === "pinch" && prevTouchPts.size === 2) {
        const pts = Array.from(prevTouchPts.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (prevPinchDist > 8 && dist > 8) {
          const midSx = (((pts[0].x + pts[1].x) / 2) - r.left) * (previewCanvas.width / r.width);
          const midSy = (((pts[0].y + pts[1].y) / 2) - r.top) * (previewCanvas.height / r.height);
          previewZoomAt(dist / prevPinchDist, midSx, midSy);
          prevPinchDist = dist;
        }
        return;
      }

      if (prevInteract.dragging && prevInteract.mode === "2d-pan") {
        const dx = (e.clientX - prevInteract.downX) * (previewCanvas.width / r.width);
        const dy = (e.clientY - prevInteract.downY) * (previewCanvas.height / r.height);
        state.previewPanX = prevInteract.startPanX + dx;
        state.previewPanY = prevInteract.startPanY + dy;
        clampPreviewPan(previewCanvas.width, previewCanvas.height);
        drawPreviewMap();
        return;
      }

      if (prevInteract.dragging && prevInteract.mode === "3d") {
        const dx = e.clientX - prevInteract.lastX;
        const dy = e.clientY - prevInteract.lastY;
        prevInteract.lastX = e.clientX;
        prevInteract.lastY = e.clientY;
        const rotScale = 1 / Math.max(1, Math.min(3.2, state.previewZoom));
        state.previewGlobeLon = ((state.previewGlobeLon - dx * 0.42 * rotScale + 540) % 360) - 180;
        state.previewGlobeLat = Math.max(-82, Math.min(82, state.previewGlobeLat + dy * 0.36 * rotScale));
        drawPreviewMap();
        return;
      }

      if (state.previewView === "3d") {
        const hud = document.getElementById("preview-hud");
        const g = unprojPreviewOrtho(sx, sy, state.previewGlobeLon, state.previewGlobeLat, previewCanvas.width / 2, previewCanvas.height / 2, getPreviewGlobeRadius(previewCanvas.width, previewCanvas.height));
        if (g && hud) {
          const active = getActivePreviewData();
          if (active && active.mean) {
            const dt = samplePreviewGrid(active.mean, active.gridMeta, g.lon, g.lat);
            const cHit = findCountryAt(g.lon, g.lat);
            hud.textContent = cHit
              ? tr("prevHudPointCountry", { lat: g.lat.toFixed(1), lon: g.lon.toFixed(1), country: cHit.n, dt: formatSignedDt(dt) })
              : tr("prevHudPoint", { lat: g.lat.toFixed(1), lon: g.lon.toFixed(1), dt: formatSignedDt(dt) });
          }
        } else if (hud) {
          hud.textContent = getPreviewDefaultHud();
        }
        return;
      }

      if (state.previewView === "2d") {
        const g = unprojPreviewNE(sx, sy, previewCanvas.width, previewCanvas.height, getPreviewPad(previewCanvas.width));
        const hud = document.getElementById("preview-hud");
        if (g) {
          const moved = prevInteract.dragging && Math.hypot(e.clientX - prevInteract.downX, e.clientY - prevInteract.downY) >= 6;
          if (moved && prevInteract.mode === "2d") {
            const lonA = Math.max(-180, Math.min(180, Math.round(g.lon)));
            const latA = Math.max(-90, Math.min(90, Math.round(g.lat)));
            const w = Math.min(prevInteract.startLon, lonA);
            const ea = Math.max(prevInteract.startLon, lonA);
            const s = Math.min(prevInteract.startLat, latA);
            const n = Math.max(prevInteract.startLat, latA);
            if (ea - w >= 2 && n - s >= 2) {
              state.lonMin = w; state.lonMax = ea; state.latMin = s; state.latMax = n;
              state.regionName = "Custom Area";
              state.regionTrimmed = false;
              renderPreviewPanel();
            }
          }
          const active = getActivePreviewData();
          if (hud && active && active.mean) {
            const dt = samplePreviewGrid(active.mean, active.gridMeta, g.lon, g.lat);
            const cHit = !moved ? findCountryAt(g.lon, g.lat) : null;
            hud.textContent = cHit
              ? tr("prevHudPointCountry", { lat: g.lat.toFixed(1), lon: g.lon.toFixed(1), country: cHit.n, dt: formatSignedDt(dt) })
              : tr("prevHudPoint", { lat: g.lat.toFixed(1), lon: g.lon.toFixed(1), dt: formatSignedDt(dt) });
          }
        } else if (hud) {
          hud.textContent = getPreviewDefaultHud();
        }
      }
    });

    previewCanvas.addEventListener("pointerleave", () => {
      if (prevInteract.dragging) return;
      const hud = document.getElementById("preview-hud");
      if (hud) hud.textContent = getPreviewDefaultHud();
    });

    function onPreviewPointerEnd(e) {
      prevTouchPts.delete(e.pointerId);
      if (prevInteract.mode === "pinch") {
        if (prevTouchPts.size < 2) {
          prevPinchDist = 0;
          prevInteract.dragging = false;
          prevInteract.mode = null;
        }
        return;
      }
      if (!prevInteract.dragging) return;
      const mode = prevInteract.mode;
      const dist = Math.hypot(e.clientX - prevInteract.downX, e.clientY - prevInteract.downY);
      const r = previewCanvas.getBoundingClientRect();
      const sx = (e.clientX - r.left) * (previewCanvas.width / r.width);
      const sy = (e.clientY - r.top) * (previewCanvas.height / r.height);

      if (mode === "2d-pan") {
        previewCanvas.style.cursor = "";
      } else if (dist < 6) {
        // Click/tap a country directly in 2D OR 3D Globe!
        const g = mode === "3d"
          ? unprojPreviewOrtho(sx, sy, state.previewGlobeLon, state.previewGlobeLat, previewCanvas.width / 2, previewCanvas.height / 2, getPreviewGlobeRadius(previewCanvas.width, previewCanvas.height))
          : unprojPreviewNE(sx, sy, previewCanvas.width, previewCanvas.height, getPreviewPad(previewCanvas.width));
        if (g) {
          const hit = findCountryAt(g.lon, g.lat);
          if (hit) selectPreviewCountry(hit);
        }
      } else if (mode === "2d") {
        syncInputs();
        analyzeSelectedArea();
        renderVariablesTable();
        updateGeneratedCode();
      }
      prevInteract.dragging = false;
      prevInteract.mode = null;
    }

    previewCanvas.addEventListener("pointerup", onPreviewPointerEnd);
    previewCanvas.addEventListener("pointercancel", onPreviewPointerEnd);
  }

  window.__onLanguageChanged = function () {
    syncThemeButtonLabel();
    updateMapAttribution();
    syncCodeMethodUi();
    analyzeSelectedArea();
    renderVariablesTable();
    renderLiveDatasets();
    updateCartBar();
    renderQuickStart();
    renderPreviewPanel();
    syncGlossaryDrawer();
    annotateGlossaryTerms(document);
    updateGeneratedCode();
    if (state.activeEndpoint || state.liveItems.length > 0) {
      updateEsgfStatusBanner();
    }
  };

  function refreshAll() {
    drawMap();
    analyzeSelectedArea();
    renderVariablesTable();
    updateGeneratedCode();
  }

  Object.assign(window, {
    zoomStep,
    resetView,
    setProjection,
    setToolMode,
    setCoordFormat,
    onManualCoordChange,
    onCountrySearchInput,
    onCountrySearchKeydown,
    pickSearchedCountry,
    applyPreset,
    resetGlobal,
    renderVariablesTable,
    selectVariable,
    onFilterChanged,
    updateGeneratedCode,
    checkLiveEsgf,
    loadNextEsgfPage,
    loadAllEsgfPages,
    setLiveModelFilter,
    onLiveClientFilter,
    toggleSelectAllVisible,
    previewItemFootprint,
    toggleFilesRow,
    toggleDatasetCart,
    clearCart,
    downloadWgetScript,
    downloadPythonScript,
    switchCodeTab,
    toggleCodeMethodsMenu,
    downloadCurrentScript,
    switchMainTab,
    toggleAllFaq,
    toggleTheme,
    toggleLayersMenu,
    setBasemap,
    toggleMapOverlay,
    copyCode,
    copyCdoCommand,
    openCiteModal,
    closeCiteModal,
    copyCitation,
    toggleGlossaryDrawer,
    onGlossarySearch,
    pickQuickStart,
    applyQuickStartRecipe,
    setPreviewView,
    setPreviewScenario,
    setPreviewWindow,
    togglePreviewSpin,
    previewZoomStep,
    previewResetView,
    togglePreviewPlay,
    cyclePreviewSpeed,
    onPreviewYearSlide,
    applyPreviewPreset,
    openPreviewInExplorer,
    drawPreviewMap
  });

  try {
    const savedTheme = localStorage.getItem("cmip7_theme");
    if (savedTheme === "light") document.documentElement.classList.add("light");
    else if (savedTheme === "dark") document.documentElement.classList.remove("light");
    const savedFmt = localStorage.getItem("cmip7_coord_format");
    if (savedFmt === "signed" || savedFmt === "cardinal" || savedFmt === "lon360") state.coordFormat = savedFmt;
  } catch (_) {}

  if (window.CMIP7_I18N) window.CMIP7_I18N.applyDomTranslations();
  loadStateFromHash();
  syncInputs();
  syncThemeButtonLabel();
  syncLayersUi();
  syncCodeMethodUi();
  document.getElementById("proj-ne").classList.toggle("active", state.projection === "naturalEarth");
  document.getElementById("proj-eq").classList.toggle("active", state.projection === "equirect");
  renderQuickStart();
  renderPreviewPanel();
  syncGlossaryDrawer();
  annotateGlossaryTerms(document);
  refreshAll();
  const initialTab = getInitialTabFromUrl();
  if (initialTab !== "explorer") switchMainTab(initialTab);
  window.addEventListener("hashchange", () => {
    const t = getInitialTabFromUrl();
    if (t === "guides" || t === "explorer" || t === "quickstart" || t === "preview") switchMainTab(t);
  });
  maybeAutoQuery();
})();
