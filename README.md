<p align="center">
  <img src="assets/brand/cmip7-area-explorer_lockup-horizontal_dark.png" alt="CMIP7 Area Explorer" width="680" />
</p>

# CMIP7 Area Explorer & ESGF-NG Web Portal

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24599748.svg)](https://doi.org/10.5281/zenodo.24599748)

- **Live Web App**: **https://mgpcamargo.github.io/cmip7-area-explorer/** (English · Português · Español)
- **Visual Quick Guides (PDF · v1.3.1)**:
  - English: **[docs/CMIP7_Area_Explorer_Visual_Guide.pdf](docs/CMIP7_Area_Explorer_Visual_Guide.pdf)**
  - Português (PT-BR): **[docs/CMIP7_Area_Explorer_Visual_Guide_PT-BR.pdf](docs/CMIP7_Area_Explorer_Visual_Guide_PT-BR.pdf)**
  - Español (ES): **[docs/CMIP7_Area_Explorer_Visual_Guide_ES.pdf](docs/CMIP7_Area_Explorer_Visual_Guide_ES.pdf)**

Open-source interactive cartographic web application and Python CLI utility to **preview, sort, and download** state-of-the-art **CMIP7** (`MIP-DRS7`) climate projection datasets directly from live **ESGF-NG STAC** catalogs.

<p align="center">
  <img src="assets/preview-warming-3d.png" alt="CMIP7 Area Explorer — Real CMIP7-AFT 3D Warming Preview Globe" width="900" />
</p>

> *Community-contributed open-source tool for WCRP CMIP7 (MIT License). CMIP7 climate model outputs accessed via ESGF-NG are licensed under **CC-BY-4.0**.*

## Key Capabilities

- **Warming Preview (Real CMIP7-AFT 2D Map, 3D Globe & Timelapse)**:
  - Displays real multi-model near-surface air temperature change (`tas_tavg-h2m-hxy-u`, relative to `1985–2014`) computed directly from live ESGF-NG CMIP7-AFT runs (`scen7-vl`, `scen7-m`, `scen7-h`).
  - Switch between **2D Natural Earth** and a high-contrast **3D Orthographic Globe** with opt-in **Spin** (keeps spinning smoothly after dragging/tilting), zoom & pan, single-click country selection, **Global** & 11 regional presets, multi-decade windows (`2030–2050`, `2070–2100`), optional `2025–2100` single-year slider + **Play** timelapse (`1×`/`2×`), per-model comparison bars, and one-click **Download this region's CMIP7 data →** handoff to Area Explorer.
  - Precomputed bundle (`data/cmip7-warming-preview.js`) auto-discovers newly published CMIP7 models via [`scripts/build_cmip7_preview.py`](scripts/build_cmip7_preview.py) and refreshes automatically every month via [`.github/workflows/refresh-warming-preview.yml`](.github/workflows/refresh-warming-preview.yml) (with regression guards so mirror outages never degrade the live ensemble).
- **High-Detail Cartographic Base, Satellite Switcher & Flexible Coordinates**:
  - **Natural Earth 1:50m Vector Atlas** (`data/world-50m.js`, public domain) + **ESA Copernicus Sentinel-2 Cloudless Satellite** tiles (via EOX, CC-BY-4.0) projected seamlessly in both **Natural Earth** and **Equirectangular** views.
  - **Smart Coordinate Input & Display Toggle (`±180°` | `N/S/E/W` | `0–360°`)**: Type `-90`, `90 S`, `23,5°S`, `23°30'S`, `45 W`, `45 O`, `120 L`, or `278°E` directly in any mode with zero sign-mixing bugs, or double-click / search any country on the map.
- **Quick Start Tab & Universal Hover Explanations**:
  - Dedicated **Quick Start** (`Início Rápido` / `Inicio Rápido`) tab with a 3-click guided chooser (**Question × Background × Time Window**), minimalist-icon **Explore by Topic** cards with **Keep in mind** caveats, and one-click **Load in Explorer →** pre-fill that preserves your selected map box.
  - **Universal Inline Hover Popovers**: Hover or tap dotted acronyms, CMIP7 branded variable codes (dynamically decoded, e.g. `tas_tmax-h2m-hxy-u`), RIPF ensemble variants (`r6i1p1f2`), scenarios (`scen7-m`), model names, and Python/CDO calls (`ds.isel`, `assign_coords`, `cdo sellonlatbox`) across prose, tables, and the Step 03 code box, plus subtle `(?)` filter badges.
- **Live ESGF-NG STAC Dataset Explorer & Regional Subsetting Scripts**:
  - Queries `https://discovery.east.esgf.io/search` (with automatic fallback to `https://api.stac.esgf.ceda.ac.uk/search`) for live CMIP7 holdings — any newly released CMIP7 model or scenario appears automatically.
  - Export `subset_cmip7.py` (`intake-esgf` + `xarray` area crop handling `0..360` longitudes, 2D curvilinear ocean grids via `ds.isel`, and `360_day` calendars), `download_cmip7.sh` (`wget` + `cdo sellonlatbox`), STAC API `cURL`, or `ESGpull` CLI commands.
- **Multilingual UI, Practical FAQs & Searchable Glossary**:
  - Instant switching between **English**, **Português (PT-BR)**, and **Español (ES)** (`?lang=en|pt|es`), defaulting to English, with persistent Light/Dark themes.
  - Reorganized **Guides** tab with visual-first **PDF Quick Guides**, 8 practical usage **FAQs**, CMIP7 reference cards, a **collapsible searchable 30-term Glossary**, and a **How to Cite** modal.

## Local Usage

### Web App

Serve locally with Python (or open `index.html` directly):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

### Python Area Checker CLI (Standard Library Only)

```bash
python3 scripts/cmip7_check_area.py \
  --bbox -82 -56 -34 13 \
  --experiment scen7-vl \
  --variable tas \
  --branded tas_tavg-h2m-hxy-u
```

### Rebuilding the Warming Preview Dataset

```bash
pip install numpy xarray netCDF4 cftime
python3 scripts/build_cmip7_preview.py
```

## Citation & License

- **Software License**: [MIT License](LICENSE) · Copyright (c) 2026 Marcelo G. P. Camargo (Department of Atmospheric Sciences, IAG/USP).
- **Citation**: Click **How to Cite** in the portal footer or use [`CITATION.cff`](CITATION.cff) · Zenodo DOI: **[10.5281/zenodo.24599748](https://doi.org/10.5281/zenodo.24599748)**.
- **Data & Map Credits**:
  - CMIP7 model datasets: WCRP CMIP7 participating modeling groups (**CC-BY-4.0**) & overview paper **Dunne et al. (2025)** ([10.5194/gmd-18-6671-2025](https://doi.org/10.5194/gmd-18-6671-2025)).
  - Vector boundaries & lakes: Natural Earth 1:50m (**Public Domain**).
  - Satellite imagery tiles: ESA Copernicus Sentinel-2 Cloudless via EOX IT Services GmbH (**CC-BY-4.0**).

## CMIP7 References

- [Dunne et al. (2025) · CMIP7 & Fast Track Overview (GMD)](https://doi.org/10.5194/gmd-18-6671-2025)
- [WCRP CMIP7 Guidance & Documentation](https://wcrp-cmip.github.io/cmip7-guidance/latest/)
- [WCRP-CMIP Tools Database](https://wcrp-cmip.org/tools/)
- [ESGF MetaGrid Portal](https://metagrid.esgf-west.org/)
