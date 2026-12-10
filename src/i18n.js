(function () {
  "use strict";

  const PRESET_NAMES = {
    "South America": { en: "South America", pt: "América do Sul", es: "América del Sur" },
    "Amazon Basin": { en: "Amazon Basin", pt: "Bacia Amazônica", es: "Cuenca Amazónica" },
    "North America": { en: "North America", pt: "América do Norte", es: "América del Norte" },
    "Europe": { en: "Europe", pt: "Europa", es: "Europa" },
    "Mediterranean": { en: "Mediterranean", pt: "Mediterrâneo", es: "Mediterráneo" },
    "Africa": { en: "Africa", pt: "África", es: "África" },
    "East Asia": { en: "East Asia", pt: "Leste Asiático", es: "Asia Oriental" },
    "Australia & NZ": { en: "Australia & NZ", pt: "Austrália e NZ", es: "Australia y NZ" },
    "Niño 3.4 (ENSO)": { en: "Niño 3.4 (ENSO)", pt: "Niño 3.4 (ENOS)", es: "Niño 3.4 (ENOS)" },
    "North Atlantic": { en: "North Atlantic", pt: "Atlântico Norte", es: "Atlántico Norte" },
    "Arctic": { en: "Arctic", pt: "Ártico", es: "Ártico" },
    "Global": { en: "Global", pt: "Global", es: "Global" },
    "Custom Box": { en: "Custom Box", pt: "Área Personalizada", es: "Área Personalizada" }
  };

  const TRANSLATIONS = {
    en: {
      htmlLang: "en",
      pageTitle: "CMIP7 Area Explorer & ESGF-NG Portal",
      subtitle: "Preview, sort, and download state-of-the-art climate projection datasets.",
      navExplorer: "Area Explorer",
      navGuides: "Guides",
      switchToDark: "Switch to Dark Mode",
      switchToLight: "Switch to Light Mode",
      step01Title: "Select Geographic Area",
      projNE: "Natural Earth",
      projEq: "Equirectangular",
      toolDraw: "Draw Box",
      toolPan: "Pan",
      btnGlobal: "Global",
      btnGlobalTitle: "Select full globe (-90..90, -180..180)",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomReset: "Reset zoom & pan",
      layersTitle: "Map layers (Atlas & Satellite)",
      mapType: "Map Type",
      layerAtlas: "Atlas",
      layerSatellite: "Satellite",
      mapDetails: "Map Details",
      bordersLabels: "Borders & Labels",
      latLonGrid: "Lat/Lon Grid",
      attribAtlas: "Natural Earth 1:50m (Public Domain)",
      attribSatellite: "Imagery: Copernicus Sentinel-2 Cloudless (EOX) · CC-BY-4.0",
      hudDefault: "Lat: — , Lon: —",
      hudOcean: "Ocean",
      hudDoubleClick: "2× click to select",
      regionsLabel: "Regions:",
      presetSouthAmerica: "South America",
      presetAmazon: "Amazon Basin",
      presetNorthAmerica: "North America",
      presetEurope: "Europe",
      presetMediterranean: "Mediterranean",
      presetAfrica: "Africa",
      presetEastAsia: "East Asia",
      presetAustraliaNZ: "Australia & NZ",
      presetNino34: "Niño 3.4",
      presetNorthAtlantic: "North Atlantic",
      presetArctic: "Arctic",
      boundsHeading: "Area Bounds & Diagnostics",
      latMin: "Latitude (Min)",
      latMax: "Latitude (Max)",
      lonMin: "Longitude (Min)",
      lonMax: "Longitude (Max)",
      latInputTitle: "Accepts -90..90 or N/S (e.g. 90 S, 23.5°N)",
      lonInputTitle: "Accepts -180..180, E/W (e.g. 45 W), or 0..360",
      coordFormatHint: "Type -90, 90 S, 45 W, or 0–360",
      countrySearchPlaceholder: "Jump to country (e.g. Brazil, Spain, Japan)...",
      noCountryMatch: "No matching country found",
      eligibilityHeading: "Regional Eligibility Summary",
      areaStatLabel: "Area",
      gridCellsLabel: "1°×1° Grid Cells",
      gridCellsTooltip: "Reference count at 1°×1° resolution; native CMIP7 model grids vary by source_id",
      surfaceSplitTooltip: "Estimated from a 21×21 spatial sample grid over the selected box",
      primaryLandmassTooltip: "Primary landmass bounds (excludes antimeridian wrap or distant overseas territories)",
      surfacePrefix: "Surface:",
      surfaceMixedShort: "Mixed",
      surfaceLand: "Land-only",
      surfaceOcean: "Ocean-only",
      landWord: "Land",
      oceanWord: "Ocean",
      intersectingLabel: "Intersecting territories: ",
      openOcean: "Open Ocean (international waters)",
      moreCount: "+{n} more",
      twoPathTitle: "Two ways to get this {pct}% area:",
      twoPathTitleDefault: "Two ways to get this area:",
      pathATitle: 'A. Regional subset output <span class="rec-tag">Recommended</span>',
      pathADesc: 'Export and run the Step 03 Python script on your machine to download a cropped <span class="mono">.nc</span> file for your region.',
      pathBTitle: "B. Full-globe NetCDF links / wget",
      pathBDesc: 'Official ESGF mirrors host global (<span class="mono">_glb_</span>) files. Download them directly or via <span class="mono">wget</span>, then crop locally with <span class="mono">cdo sellonlatbox</span>.',
      step02Title: "Select Variable & Search Catalog",
      step02Desc: "Pick a climate variable and scenario to find available datasets.",
      domainAll: "All Realms / Domains",
      domainAtmos: "Atmosphere (atmos)",
      domainOcean: "Ocean (ocean)",
      domainLand: "Land (land)",
      domainSeaIce: "Sea Ice (seaIce)",
      domainOcnBgchem: "Ocean Biogeochem (ocnBgchem)",
      expHistorical: "historical (1850–2021)",
      expEsmHist: "esm-hist (Emissions-driven)",
      expScenVl: "scen7-vl (ScenarioMIP Very Low)",
      expScenM: "scen7-m (ScenarioMIP Medium)",
      expScenH: "scen7-h (ScenarioMIP High)",
      expAmip: "amip (Atmos-only)",
      expPiControl: "piControl (Pre-industrial)",
      exp1pct: "1pctCO2 (Idealized)",
      expAbrupt: "abrupt-4xCO2 (Idealized)",
      gridAny: "Any CMIP7 grid_label",
      gridG110: "g110 (Atmos/Land standard)",
      gridG126: "g126 (Ocean standard)",
      gridG108: "g108 (Atmos vector/wind)",
      gridG124: "g124 (Ocean vector)",
      startDateTitle: "Start date (YYYY-MM-DD)",
      endDateTitle: "End date (YYYY-MM-DD)",
      thVarId: "Var ID",
      thBranded: "CMIP7 Branded Name",
      thDesc: "Description",
      thRealm: "Realm (Mask)",
      thFreq: "Freq",
      thCmip6: "CMIP6 Legacy",
      thAreaStatus: "Area Status",
      varDescs: {
        tas: "Near-Surface Air Temperature (2m mean)",
        tasmax: "Daily Max Near-Surface Air Temp (2m)",
        tasmin: "Daily Min Near-Surface Air Temp (2m)",
        pr: "Precipitation Flux",
        psl: "Sea Level Pressure",
        uas: "Eastward Near-Surface Wind (10m)",
        rsds: "Surface Downwelling Shortwave Radiation",
        tos: "Sea Surface Temperature",
        zos: "Sea Surface Height Above Geoid",
        sos: "Sea Surface Salinity",
        mrso: "Total Soil Moisture Content",
        lai: "Leaf Area Index",
        siconc: "Sea-Ice Area Percentage",
        fgco2: "Surface Downward Mass Flux of CO2"
      },
      eligPolarOk: "Available (polar sea)",
      eligPolarNo: "Low/no sea ice",
      eligLandOk: "Available (land)",
      eligLandNo: "No land in box",
      eligOceanOk: "Available (ocean)",
      eligOceanNo: "No ocean in box",
      eligOk: "Available",
      btnScanEsgf: "Scan Live ESGF-NG Datasets",
      page50: "50 per page",
      page100: "100 per page",
      page200: "200 per page",
      pageAll: "Load all matches",
      autoQueryLabel: "Auto-query on filter change",
      statusReady: 'Ready to query <span class="mono">discovery.east.esgf.io/search</span>',
      statusQuerying: '<span class="muted">Querying ESGF-NG STAC for <span class="mono">{branded}</span> ({exp})...</span>',
      statusZero: '<span class="warn-text">0 live datasets found</span> for <span class="mono">{branded}</span> in <span class="mono">{exp}</span> (try <span class="mono">scen7-vl</span>, <span class="mono">scen7-h</span>, <span class="mono">historical</span>, or <span class="mono">esm-hist</span>).',
      statusMatched: '<span class="ok-text">{total} datasets matched</span> via <span class="mono">{host}</span> (showing {shown}).',
      statusLoadingMore: '<span class="muted">Loading {loaded} / {total} datasets...</span>',
      statusLoadErr: '<span class="warn-text">Error loading next page ({msg}).</span>',
      statusStoppedErr: '<span class="warn-text">Stopped loading all pages ({msg}). Showing {shown}.</span>',
      statusFetchUnavail: '<span class="warn-text">Live browser fetch unavailable ({msg}).</span> Use <span class="mono">scripts/cmip7_check_area.py</span> in your terminal.',
      allLoaded: "All loaded ({n})",
      allFreqs: "All freqs",
      searchPlaceholder: "Filter model, variant, grid...",
      thModel: "Model (source_id)",
      thExpVar: "Experiment / Variant",
      thBrandedVar: "Branded Variable",
      thFreqGrid: "Freq · Grid",
      thTimeSpan: "Time Span",
      thSize: "Size",
      thFiles: "Files",
      noMatchFilter: "No loaded datasets match the current filter.",
      btnHide: "Hide",
      btnFiles: "Files",
      drawerNote: '<strong style="color:var(--fg);">Official ESGF mirrors only store full-globe files (<span class="mono">_glb_</span>).</strong> To get only your box (<span class="mono">{latMin}°..{latMax}°N, {lonMin}°..{lonMax}°E</span>), export and run the Python script in Step 03 on your machine, or crop these files after downloading.',
      fullGlobePill: "Full Globe",
      downloadGlobalNc: "Download Global .nc ↗",
      cropAfterDownload: "Crop after download:",
      btnCopyCdo: "Copy CDO",
      noHttpAssets: "No HTTP file assets listed.",
      paginationSummary: "Loaded {loaded} of {total} matched datasets",
      loadingText: "Loading...",
      btnLoadNext: "Load Next {n}",
      btnLoadAllRem: "Load All Remaining ({n})",
      cartLabel: "Download Cart:",
      cartSummary: "{n} dataset(s) · {files} global NetCDF file(s) · {size}",
      cartSummaryZero: "0 datasets selected",
      btnCartPy: "Python Subset (.py) · Area Only ★",
      btnCartWget: "wget (.sh) · Full Global Files",
      btnClearCart: "Clear Cart",
      step03Title: "Export Regional Download / Subsetting Script",
      selectionLabel: "Selection:",
      codeTabPython: "Python Area Crop ★",
      codeTabStac: "STAC API (cURL)",
      codeTabCli: "ESGpull / CDO CLI",
      codeOtherMethods: "Other methods",
      codeOptPyTitle: "Python Area Crop ★ (Recommended)",
      codeOptPyDesc: "Downloads & crops only your region into a local .nc file. Best for most researchers & students.",
      codeOptStacTitle: "STAC API (cURL)",
      codeOptStacDesc: "Fetches raw JSON catalog metadata & file URLs. Best for developers and shell/jq pipelines.",
      codeOptCliTitle: "ESGpull / CDO CLI",
      codeOptCliDesc: "Terminal bulk download & CDO cropping commands. Best for Linux/HPC clusters & multi-model archives.",
      btnDownloadPy: "Download .py",
      btnDownloadSh: "Download .sh",
      btnCopy: "Copy",
      btnCopied: "Copied!",
      visualGuidePdf: "docs/CMIP7_Area_Explorer_Visual_Guide.pdf",
      visualGuideTitle: "Visual User Guide",
      visualGuideDesc: "Illustrated PDF walkthrough covering area selection, CMIP7 branded variables, live ESGF-NG queries, and local subsetting scripts.",
      visualGuideCta: "Open Visual Guide ↗",
      guide01Title: "How CMIP7 Data Access Works",
      guide01Body: `
        <li><strong style="color:var(--fg);">Modern STAC catalog search:</strong> CMIP7 replaces legacy ESGF nodes with cloud-friendly STAC APIs (<span class="mono">discovery.east.esgf.io</span>, <span class="mono">api.stac.esgf.ceda.ac.uk</span>).</li>
        <li><strong style="color:var(--fg);">Institutional / GitHub sign-in (No OpenID):</strong> Authenticate on MetaGrid (<span class="mono">metagrid.esgf-west.org</span>) using Institutional SSO or GitHub when required.</li>
        <li><strong style="color:var(--fg);">Global files + local Python cropping:</strong> Official ESGF mirrors host full-globe <span class="mono">.nc</span> files under <strong>CC-BY-4.0</strong>. This tool builds an <span class="mono">intake-esgf</span> + <span class="mono">xarray</span> script that subsets your exact bounding box and saves a regional NetCDF4 file.</li>`,
      guide02Title: "CMIP7 Branded Variable Syntax",
      guide02Intro: 'Instead of CMIP6 table prefixes like <span class="mono">day.tasmax</span>, CMIP7 places the root physical variable first followed by structured branding suffixes:',
      guide02Body: `
        <li><span class="mono" style="color:var(--fg);">tas</span>: root variable (air temperature; <span class="mono">pr</span> = precipitation, <span class="mono">tos</span> = sea surface temp)</li>
        <li><span class="mono" style="color:var(--fg);">tmax / tavg</span>: temporal statistic (daily maximum vs. time mean)</li>
        <li><span class="mono" style="color:var(--fg);">h2m</span>: vertical coordinate (2m height; <span class="mono">u</span> = unlevelled/surface)</li>
        <li><span class="mono" style="color:var(--fg);">u / sea / lnd</span>: horizontal area mask (unmasked everywhere, ocean-only, or land-only)</li>`,
      guide03Title: "Standardized Grids & Experiments",
      guide03Body: `
        <li><strong style="color:var(--fg);">Grid labels (<span class="mono">grid_label</span>):</strong> Codes such as <span class="mono">g110</span> (atmosphere/land) or <span class="mono">g126</span> (ocean) identify MIP-DRS7 grid definitions. Leave set to <strong>Any</strong> unless comparing a single target grid.</li>
        <li><strong style="color:var(--fg);">Core &amp; ScenarioMIP experiments:</strong> Includes <span class="mono">historical</span>, <span class="mono">esm-hist</span> (emissions-driven), <span class="mono">piControl</span>, <span class="mono">amip</span>, idealized CO₂ runs, and <span class="mono">scen7-vl</span> / <span class="mono">scen7-m</span> / <span class="mono">scen7-h</span> projections.</li>`,
      guide04Title: "Choosing a Download Workflow",
      guide04Body: `
        <li><strong style="color:var(--fg);">Regional subset only:</strong> Click <strong style="color:var(--fg);">Download .py</strong> (or <strong style="color:var(--fg);">Copy</strong>) under <strong style="color:var(--fg);">Python Area Crop ★</strong> in Step 03 and run it locally in Python to fetch and save a cropped <span class="mono">.nc</span> file.</li>
        <li><strong style="color:var(--fg);">Direct full-globe NetCDF files:</strong> Use <strong style="color:var(--fg);">Download Global .nc ↗</strong> or <strong style="color:var(--fg);">wget (.sh)</strong>, then crop locally with <span class="mono">cdo sellonlatbox,...</span>.</li>
        <li><strong style="color:var(--fg);">Advanced / HPC workflows:</strong> Open <strong style="color:var(--fg);">Other methods ▾</strong> in Step 03 for raw <span class="mono">STAC API (cURL)</span> queries, <span class="mono">ESGpull</span> CLI (<span class="mono">v0.10.0+</span>), or <strong>Globus</strong> via <a href="https://metagrid.esgf-west.org/" target="_blank" rel="noopener noreferrer">ESGF MetaGrid</a>.</li>`,
      glossaryTitle: "Glossary",
      thAcronym: "Acronym",
      thMeaning: "Meaning",
      thExplanation: "Explanation",
      glossary: [
        ["AMIP", "Atmospheric Model Intercomparison Project", "A standardized climate experiment running atmosphere-only models forced by observed sea surface temperatures and sea ice."],
        ["API", "Application Programming Interface", "A structured software interface allowing scripts and web applications to query live ESGF-NG catalogs programmatically."],
        ["CC-BY-4.0", "Creative Commons Attribution 4.0 International", "The open data license under which CMIP7 model outputs are published, requiring attribution to the modeling groups."],
        ["CDO", "Climate Data Operators", 'A command-line toolkit for manipulating gridded climate files, used via <span class="mono">sellonlatbox</span> to crop global NetCDF files locally.'],
        ["CLI", "Command-Line Interface", 'A text-based terminal interface used to execute tools such as <span class="mono">esgpull</span>, <span class="mono">cdo</span>, and standalone Python scripts.'],
        ["CMIP7", "Coupled Model Intercomparison Project Phase 7", "The seventh phase of the global WCRP framework coordinating standardized climate model experiments and data releases."],
        ["CMIP7-AFT", "CMIP7 Assessment Fast Track", "Priority CMIP7 model simulations released ahead of the full archive to support upcoming international climate assessments."],
        ["CMIP-IPO", "CMIP International Project Office", "The international coordination office supporting CMIP governance, technical standards, and modeling community outreach."],
        ["CMOR", "Climate Model Output Rewriter", "The standard software library and formatting convention traditionally used to structure climate model variables and metadata."],
        ["CORS", "Cross-Origin Resource Sharing", "A browser security mechanism enabled by ESGF-NG STAC endpoints so this client-side page can query live datasets directly."],
        ["cURL", "Client URL", "A command-line utility for transferring data over HTTP/HTTPS, used in Step 03 to send STAC catalog search requests."],
        ["ENSO", "El Niño–Southern Oscillation", "A major coupled ocean–atmosphere climate oscillation in the tropical Pacific, monitored via regions such as the Niño 3.4 box."],
        ["EOX", "EOX IT Services", "The geospatial service provider hosting the open Copernicus Sentinel-2 Cloudless satellite tile mosaic used in the map viewer."],
        ["ESA", "European Space Agency", "The European space organization operating the Copernicus Sentinel-2 satellites that capture the Satellite layer imagery."],
        ["ESGF", "Earth System Grid Federation", "The global federated data infrastructure that stores and distributes CMIP climate simulation outputs worldwide."],
        ["ESGF-NG", "Earth System Grid Federation Next Generation", "The modernized ESGF architecture built around cloud-friendly STAC search APIs and federated single sign-on."],
        ["ESM", "Earth System Model", 'A comprehensive climate model used in runs like <span class="mono">esm-hist</span> that interactively couples physics with the carbon cycle.'],
        ["HPC", "High-Performance Computing", "Supercomputing clusters and institutional workstations commonly used to download and process multi-model NetCDF ensembles."],
        ["IAG/USP", "Institute of Astronomy, Geophysics and Atmospheric Sciences / University of São Paulo", "The academic institute and university in Brazil where CMIP7 Area Explorer was created."],
        ["JSON", "JavaScript Object Notation", "A lightweight text data format used by STAC APIs to return dataset metadata, footprints, and file asset URLs."],
        ["MIP-DRS7", "Model Intercomparison Project Data Reference Syntax for CMIP7", "The official CMIP7 metadata and naming standard defining branded variables, grid labels, realms, and directory layouts."],
        ["MIT", "Massachusetts Institute of Technology (License)", "The permissive open-source software license governing the CMIP7 Area Explorer web application and companion script."],
        ["NetCDF4", "Network Common Data Form (Version 4)", "An HDF5-backed binary scientific file format used across CMIP to store multidimensional gridded climate variables."],
        ["OpenID", "Open Identity (Legacy ESGF Authentication)", "The retired federated login system from legacy ESGF portals, replaced by Institutional SSO and GitHub in ESGF-NG."],
        ["ScenarioMIP", "Scenario Model Intercomparison Project", 'The CMIP activity defining future emissions and socioeconomic projection experiments such as <span class="mono">scen7-vl</span>, <span class="mono">scen7-m</span>, and <span class="mono">scen7-h</span>.'],
        ["SSO", "Single Sign-On", "Modern institutional or GitHub authentication used on ESGF MetaGrid when transferring large ensembles via Globus."],
        ["STAC", "SpatioTemporal Asset Catalog", "An open geospatial catalog specification enabling fast filtering of climate datasets by bounding box, time, and model properties."],
        ["WCRP", "World Climate Research Programme", "The international scientific body coordinating CMIP and global climate variability and projection research."],
        ["WGS84", "World Geodetic System 1984", "The standard geographic latitude/longitude reference system used for bounding boxes and satellite tile layers."],
        ["Zarr", "Zarr Chunked Array Format", 'A cloud-optimized chunked array format supported alongside NetCDF by <span class="mono">xarray</span> and <span class="mono">intake-esgf</span>.']
      ],
      faqTitle: "Frequently Asked Questions",
      btnExpandAll: "Expand All",
      btnCollapseAll: "Collapse All",
      faqs: [
        [
          "01",
          "How do I select a country, region, or custom area on the map?",
          'You can delimit an area in four ways: drag a box on the map, <strong>double-click any country</strong> in Area Explorer (or single-click a country in <strong>Warming Preview</strong>), type a country name in the <strong>Jump to country</strong> bar, or enter exact Latitude/Longitude bounds in <span class="mono">±180°</span>, <span class="mono">N/S/E/W</span> (e.g. <span class="mono">90 S</span>, <span class="mono">45 W</span>), or <span class="mono">0–360°</span> format.'
        ],
        [
          "02",
          "I'm not sure which CMIP7 variable or scenario to download. Where should I start?",
          'Open the <strong>Quick Start</strong> tab and answer three quick questions (your climate topic, background, and time window) or pick a card under <strong>Explore by Topic</strong>. Clicking <strong>Load in Explorer</strong> pre-fills the matching variable, experiment, and dates in Step 02 while keeping your selected map box.'
        ],
        [
          "03",
          "How does Warming Preview work, and is it real CMIP7 data?",
          'Yes. <strong>Warming Preview</strong> displays real multi-model air temperature changes (<span class="mono">tas_tavg-h2m-hxy-u</span> relative to <span class="mono">1985–2014</span>) computed from live ESGF-NG CMIP7-AFT runs. You can switch between <span class="mono">2030–2050</span> and <span class="mono">2070–2100</span>, scrub or play the <span class="mono">2025–2100</span> timelapse, switch to the <strong>3D Globe</strong>, zoom in, and click <strong>Download this region\'s CMIP7 data</strong> to export full files.'
        ],
        [
          "04",
          "How do I download a NetCDF file cropped to only my selected region?",
          'Official ESGF-NG mirrors only distribute full-globe (<span class="mono">_glb_</span>) NetCDF4 files. To save only your bounding box, click <strong>Download .py</strong> under <strong>Python Area Crop ★</strong> in Step 03 and run it locally (<span class="mono">intake-esgf</span> + <span class="mono">xarray</span>). The script automatically handles <span class="mono">0..360</span> longitudes, 2D curvilinear ocean grids (<span class="mono">ds.isel</span>), and <span class="mono">360_day</span> model calendars.'
        ],
        [
          "05",
          'What do acronyms and codes like <span class="mono">tas_tmax-h2m-hxy-u</span>, <span class="mono">scen7-m</span>, or <span class="mono">ds.isel</span> mean?',
          'Hover or tap any dotted acronym, CMIP7 branded variable code, ScenarioMIP label, model name, or Python/CDO token anywhere on the website (including inside tables and the Step 03 code box) for an instant plain-language explanation, or search all 30 terms in the <strong>Glossary</strong> below.'
        ],
        [
          "06",
          'Why did a live search return 0 datasets, or show a warning like <span class="mono">⚠ No ocean in box</span>?',
          'Area warnings tell you ahead of time when a masked variable (<span class="mono">-sea</span> or <span class="mono">-lnd</span>) would return empty <span class="mono">NaN</span> cells over your box. If a live ESGF-NG scan returns zero datasets, leave <span class="mono">grid_label</span> set to <strong>Any</strong> and try core experiments (<span class="mono">historical</span>, <span class="mono">scen7-vl</span>, <span class="mono">scen7-h</span>), since CMIP7-AFT simulations are still being published progressively.'
        ],
        [
          "07",
          "Do I need an account, OpenID, or API key to use this portal or download files?",
          'No login or API key is required to browse, preview, or download public HTTPS NetCDF files. Legacy ESGF OpenID is retired; you only need Institutional SSO or GitHub sign-in if you later transfer multi-terabyte ensembles via Globus on <a href="https://metagrid.esgf-west.org/" target="_blank" rel="noopener noreferrer">ESGF MetaGrid</a>.'
        ],
        [
          "08",
          "What licenses govern CMIP7 datasets and this web application, and how do I cite them?",
          'All CMIP7 model outputs are released under <strong>Creative Commons Attribution 4.0 (<span class="mono">CC-BY-4.0</span>)</strong>; cite the participating modeling groups, ESGF-NG dataset DOIs, and the CMIP7 overview paper (<a href="https://doi.org/10.5194/gmd-18-6671-2025" target="_blank" rel="noopener noreferrer">Dunne et al., 2025</a>). <strong>CMIP7 Area Explorer</strong> is open-source (<a href="https://github.com/mgpcamargo/cmip7-area-explorer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a>) developed at IAG/USP and archived on Zenodo (<a href="https://doi.org/10.5281/zenodo.24599748" target="_blank" rel="noopener noreferrer"><span class="mono">10.5281/zenodo.24599748</span></a>); click <a href="#cite" onclick="openCiteModal(event)">How to Cite</a> in the footer to copy APA or BibTeX references.'
        ]
      ],
      footerSecondary: 'Developed by <strong>Marcelo G. P. Camargo</strong> · Dept. of Atmospheric Sciences (IAG/USP) · <a href="https://github.com/mgpcamargo/cmip7-area-explorer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a> · <a href="#cite" onclick="openCiteModal(event)">How to Cite</a> · CMIP7 model datasets are licensed under <strong>CC-BY-4.0</strong>.',
      citeModalTitle: "How to Cite",
      citeCmipTitle: "1. Citing CMIP7 & Datasets (CC-BY-4.0)",
      citeCmipBody: "All CMIP7 model outputs are licensed under <strong>CC-BY-4.0</strong>. Credit the participating modeling groups and ESGF-NG dataset DOIs, and cite the CMIP7 overview paper:",
      citeCmipLink: "CMIP7 Guidance ↗",
      citeAppTitle: "2. Citing CMIP7 Area Explorer (Optional)",
      citeAppNote: "If this portal or its generated scripts helped your workflow, you may acknowledge it using the Zenodo DOI below:",
      btnCopyApa: "Copy APA",
      btnCopyBibtex: "Copy BibTeX",
      btnZenodoDoi: "Zenodo DOI ↗",
      navQuickStart: "Quick Start",
      navPreview: "Warming Preview",
      prevTitle: "CMIP7 Projected Warming Preview (ΔT)",
      prevSubtitle: 'Real CMIP7-AFT multi-model air temperature change (<span class="mono">tas_tavg-h2m-hxy-u</span>) relative to <span class="mono">1985–2014</span>.',
      prevView2D: "2D Map",
      prevView3D: "3D Globe",
      prevSpin: "Spin",
      prevPlay: "Play",
      prevPause: "Pause",
      prevScaleLabel: "ΔT (°C):",
      prevOpacity: "Opacity",
      prevSideTitle: "Regional Warming Summary",
      prevModelsTitle: "Participating CMIP7-AFT Models",
      prevKeepInMind: "Preview computed on a 3° grid from published CMIP7-AFT monthly runs (1985–2014 baseline). Download full-resolution subsets in Area Explorer for formal analysis.",
      prevBtnDownload: "Download this region's CMIP7 data →",
      prevHud2D: "Click country or drag box · Scroll to zoom (Shift+Drag pans)",
      prevHud3D: "Drag to rotate · Scroll to zoom · Click country to select",
      prevHud2DMobile: "Tap country · Drag box · Pinch to zoom",
      prevHud3DMobile: "Drag to rotate · Pinch to zoom · Tap country",
      prevHudPoint: "Lat: {lat}°, Lon: {lon}° · ΔT: {dt}",
      prevHudPointCountry: "Lat: {lat}°, Lon: {lon}° · {country} · ΔT: {dt} (click to select)",
      prevYearLabel: "Year {yr} (11-yr mean)",
      prevGlobalMean: "Global mean: {val}",
      prevRangeMulti: "Inter-model range: {min} to {max} ({n} models)",
      prevRangeSingle: "1 model currently published on ESGF-NG for this scenario ({model})",
      prevMetaFoot: "Source: Live ESGF-NG CMIP7-AFT ({n} models · baseline 1985–2014 · reproducible via scripts/build_cmip7_preview.py).",
      prevAttrib: "Real CMIP7-AFT ({n} models) · ESGF-NG",
      prevToastLoaded: "Loaded {region} ({scen} · {window}) in Area Explorer.",
      step02QuickStartLink: "Not sure what to pick? Open Quick Start →",
      glossaryTip: "Tip: Hover or tap any dotted acronym or technical code across the portal for an instant explanation.",
      glossarySearchPlaceholder: "Search acronyms (e.g., STAC, CDO, ESM)...",
      glossaryBrowseAll: "Browse all ▾",
      glossaryHideList: "Hide list ▴",
      glossaryNoMatch: "No glossary terms match your search.",
      popKindGlossary: "Glossary",
      popKindControl: "Filter Guide",
      popKindBranded: "CMIP7 Branded Variable",
      popKindVariant: "CMIP Ensemble Member",
      popKindTech: "Climate / Code Term",
      qsTitle: "Not sure what to download?",
      qsSubtitle: "Answer three quick questions to get a practical CMIP7 starting point, then apply it directly in Area Explorer while keeping your selected map box.",
      qsQ1: "1. What question are you exploring?",
      qsQ2: "2. Your background with climate data?",
      qsQ3: "3. Target time window?",
      qsTopicsTitle: "Explore by Topic",
      qsTopicsDesc: "Pick a common climate topic to pre-fill the matching variable, scenario, and time window in Step 02.",
      qsChecklistKicker: "Suggested Download Checklist",
      qsBtnApply: "Apply to Explorer →",
      qsBtnLoadTopic: "Load in Explorer →",
      qsStep1Title: "1. Variable & Baseline",
      qsStep2Title: "2. Target Period & Scenario",
      qsStep3Title: "3. Ensemble Practice",
      qsKeepInMind: "Keep in mind:",
      qsVarLabel: "Variable:",
      qsPairLabel: "Suggested pair:",
      qsToastLoaded: "Loaded {title} ({varCode} · {exp}). Your map box was kept unchanged.",
      qsRoles: {
        planner: "Local Planning & Impact",
        student: "Student / Coursework",
        researcher: "Climate Research"
      },
      qsTimes: {
        hist: "Historical Baseline (1985–2014)",
        near: "Near-Term (2030–2050)",
        late: "Late-Century (2070–2100)"
      },
      qsGoals: {
        heat: {
          chip: "Heatwaves & Heat",
          title: "Urban Heatwaves & Cooling",
          level: "Planning & Impact",
          varKey: "tasmax",
          varCode: "tas_tmax-h2m-hxy-u",
          varSummary: "Daily maximum 2m air temperature.",
          realmTag: "atmos (u)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Daily maximum 2m air temperature to evaluate extreme heat days relative to a historical baseline.",
          keepInMind: {
            planner: "Global models (~100 km grid cells) smooth out street-level urban heat islands. Compare changes (anomalies) against a 1985–2014 baseline across 3–5 models, and use local downscaling for site-level design.",
            student: "Download both historical (1985–2014) and a future scenario from the same model so you can compute temperature anomalies cleanly.",
            researcher: "Verify daily frequency coverage across multiple source_ids in Step 02, and pair tas_tmax with tas_tmin to evaluate diurnal temperature range shifts."
          }
        },
        flood: {
          chip: "Extreme Rain",
          title: "Extreme Rain & Flood Screening",
          level: "Planning & Impact",
          varKey: "pr",
          varCode: "pr_tavg-u-hxy-u",
          varSummary: "Surface precipitation flux (monthly or daily).",
          realmTag: "atmos (u)",
          defaultExp: "scen7-h",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Precipitation flux to inspect shifts in wet seasons and heavy-rainfall risk over a region.",
          keepInMind: {
            planner: "Global models parameterize thunderstorms and often underestimate localized flash floods. Treat raw CMIP7 output as a regional trend indicator rather than local drainage-pipe sizing.",
            student: "CMIP precipitation is stored in kg m-2 s-1; multiply by 86,400 in xarray to convert directly to mm/day.",
            researcher: "Compare ensemble median vs. upper-tail percentiles (such as Rx1day or Rx5day) across models with distinct convection schemes."
          }
        },
        drought: {
          chip: "Agriculture & Drought",
          title: "Agriculture & Soil Drought",
          level: "Student / Applied",
          varKey: "mrso",
          varCode: "mrso_tavg-u-hxy-lnd",
          varSummary: "Total column soil moisture (land-masked).",
          realmTag: "land (lnd)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m",
          desc: "Land-masked soil moisture content paired with rainfall and temperature to explore agricultural drying stress.",
          keepInMind: {
            planner: "Land-surface models define soil column depth differently, so focus on relative percentage changes vs. baseline rather than absolute kg m-2 values.",
            student: "Notice the -lnd suffix: Step 01 will alert you if your box only covers ocean cells where land variables are empty (NaN).",
            researcher: "Pair mrso with pr and tas_tavg to separate precipitation deficits from warming-driven evaporative demand."
          }
        },
        coast: {
          chip: "Coasts & Oceans",
          title: "Coastal & Marine Heatwaves",
          level: "Planning & Impact",
          varKey: "tos",
          varCode: "tos_tavg-u-hxy-sea",
          varSummary: "Sea surface temperature (ocean-masked).",
          realmTag: "ocean (sea)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Ocean-masked sea surface temperature for coastal ecosystems, coral/fisheries risk, and regional marine warming.",
          keepInMind: {
            planner: "If you also download sea surface height (zos) for coastal flooding, note it covers ocean dynamics and thermal expansion; local flood planning also needs ice-sheet, tide, and land-motion data.",
            student: "Ocean models often use 2D curvilinear grids instead of 1D lat/lon. The exported Step 03 Python script handles this automatically via ds.isel.",
            researcher: "Pair tos with zos_tavg-u-hxy-sea and check coastal grid_label masking along narrow shelf seas."
          }
        },
        polar: {
          chip: "Polar & Sea Ice",
          title: "Polar & Sea-Ice Decline",
          level: "Student / Applied",
          varKey: "siconc",
          varCode: "siconc_tavg-u-hxy-u",
          varSummary: "Sea-ice area percentage (polar latitudes).",
          realmTag: "seaIce (u)",
          defaultExp: "scen7-h",
          pairText: "historical + scen7-vl / scen7-h",
          desc: "Sea-ice concentration (%) to examine Arctic or Antarctic seasonal retreat under low vs. high emissions pathways.",
          keepInMind: {
            planner: "Use a high-latitude ocean box (|lat| >= 58°, such as the Arctic preset in Step 01); mid-latitude boxes contain zero sea ice.",
            student: "Sea-ice outputs sit on ocean grids (often 2D curvilinear) and are cropped automatically by the Step 03 Python script.",
            researcher: "Compare September minimum vs. March maximum monthly means across scen7-vl and scen7-h to evaluate ice-free Arctic timing."
          }
        },
        carbon: {
          chip: "Carbon Cycle",
          title: "Carbon Cycle & Ocean CO2 Flux",
          level: "Climate Research",
          varKey: "fgco2",
          varCode: "fgco2_tavg-u-hxy-sea",
          varSummary: "Surface downward CO2 mass flux into the ocean.",
          realmTag: "ocnBgchem (sea)",
          defaultExp: "esm-hist",
          pairText: "esm-hist + scen7-h",
          desc: "Emissions-driven Earth System Model runs capturing interactive ocean carbon uptake and climate-carbon feedbacks.",
          keepInMind: {
            planner: "Emissions-driven experiments (esm-hist) are designed for carbon-budget and Earth-system studies rather than standard local climate impact screening.",
            student: "Make sure your Step 01 map box includes ocean area; fgco2 is ocean-masked (-sea) and empty over purely inland regions.",
            researcher: "Contrast esm-hist against concentration-driven historical runs to isolate interactive carbon-cycle feedback spread."
          }
        }
      },
      qsBaselineNote: "Download historical (1985–2014) first as your reference baseline so you can measure future changes cleanly.",
      qsTopics: {
        heat: {
          title: "Extreme Heat & Hot Days",
          desc: "Peak daytime warmth and heat-stress frequency across a region.",
          window: "2070–2100",
          tip: "Compare anomalies vs. 1985–2014; ~100 km cells smooth street-level heat islands."
        },
        flood: {
          title: "Heavy Rainfall & Wet Seasons",
          desc: "Shifts in seasonal rain totals and intense downpour risk.",
          window: "2070–2100",
          tip: "Regional signal only; convective storms are smoothed at global resolution."
        },
        drought: {
          title: "Soil Moisture & Dry Spells",
          desc: "Root-zone water balance over agricultural and river basins.",
          window: "2030–2060",
          tip: "Evaluate relative % change rather than absolute soil-depth values."
        },
        coast: {
          title: "Ocean Warming & Marine Heat",
          desc: "Coastal sea-surface warming for fisheries, reefs, and shelf seas.",
          window: "2070–2100",
          tip: "2D curvilinear ocean grids are cropped automatically via ds.isel in Step 03."
        },
        polar: {
          title: "Arctic & Antarctic Sea Ice",
          desc: "Seasonal ice-cover retreat under low vs. high pathways.",
          window: "2050–2100",
          tip: "Requires a high-latitude ocean box (|lat| >= 58°)."
        },
        carbon: {
          title: "Ocean Carbon Uptake (ESM)",
          desc: "Interactive air-sea CO2 exchange in emissions-driven runs.",
          window: "1985–2014",
          tip: "Ocean-masked (-sea); make sure your map box includes open water."
        }
      },
      qsBaselineOnlyNote: "Use 1985–2014 (or 1980–2020) in historical to benchmark model behavior against local observations.",
      qsFutureLine: "Query {pair} over {window} for your selected region.",
      qsEnsembleByRole: {
        planner: "Check at least 3–5 distinct models in the Step 02 Download Cart to capture inter-model spread rather than relying on one simulation.",
        student: "Start with 1 model to verify your Python workflow, then add 2–3 more models to compute an ensemble mean.",
        researcher: "Keep grid_label set to Any in Step 02, inspect available source_ids and variants, and regrid to a common grid during analysis."
      },
      controlHelp: {
        helpRealm: ["Realm / Domain", "Filters variables by Earth-system component: atmosphere (atmos), land surface (land), ocean (ocean), sea ice (seaIce), or ocean biogeochemistry (ocnBgchem)."],
        helpExperiment: ["CMIP7 Experiment", "Choose historical for past baselines (1850–2021), esm-hist for emissions-driven carbon runs, or scen7-vl / scen7-m / scen7-h for very-low, medium, and high future emissions scenarios."],
        helpGrid: ["CMIP7 Grid Label", "MIP-DRS7 code identifying horizontal grid definitions (e.g., g110 for atmosphere/land, g126 for ocean). Leave on Any unless comparing models on one identical grid."],
        helpBranded: ["CMIP7 Branded Variable", "Self-describing CMIP7 code formatted as root_stat-level-grid-mask (for example, tas_tmax-h2m-hxy-u = daily max 2m air temp everywhere). Hover any code in the table to decode it."],
        helpAreaStatus: ["Area Status Diagnostic", "Checks whether your Step 01 map box overlaps land, ocean, or polar zones so you know ahead of time if a masked variable (-sea or -lnd) will contain valid data."],
        helpGridCells: ["1°×1° Grid Cells Estimate", "Approximate number of standard 1-degree (~110 km) climate model cells inside your bounding box. Very small boxes may only contain 1–2 raw global model cells."],
        helpDeltaT: ["Temperature Anomaly (ΔT)", "Projected change in 2m air temperature (in °C) relative to each model's own 1985–2014 historical baseline, removing systematic model temperature biases."],
        helpTimelapse: ["Single-Year Slider & Timelapse", "Each year (2025–2100) interpolates real CMIP7-AFT 11-year centered means (every 5 years) so you see the smooth climate trend without single-year ENSO weather flicker."],
        helpModelSpread: ["Inter-Model Range (Uncertainty)", "Shows the spread from the coolest to the warmest participating CMIP7-AFT model over your box. Different climate models respond differently to the same emissions pathway."],
        helpModelsList: ["CMIP7-AFT Ensemble Models", "Real monthly runs currently published on ESGF-NG with paired historical and ScenarioMIP outputs. Hover any model name below to see its institution and country."]
      },
      techTerms: {
        historical: ["CMIP7 Historical Baseline (1850–2021)", "Simulates past climate forced by observed greenhouse gases, aerosols, solar, and volcanic records. Essential reference period for calculating future climate changes."],
        "esm-hist": ["Emissions-Driven Historical Run", "Historical Earth System Model run driven by CO2 emissions (interactive carbon cycle) rather than prescribed CO2 concentrations."],
        "scen7-vl": ["CMIP7 Very-Low Emissions Scenario", "ScenarioMIP pathway representing rapid decarbonization and strong mitigation keeping warming near Paris Agreement targets."],
        "scen7-m": ["CMIP7 Medium Emissions Scenario", "ScenarioMIP middle-of-the-road future socioeconomic and emissions pathway, commonly used as a central planning benchmark."],
        "scen7-h": ["CMIP7 High Emissions Scenario", "ScenarioMIP high-emissions pathway useful for stress-testing upper-range climate risk and high-warming impacts."],
        piControl: ["Pre-Industrial Control Simulation", "Long simulation with fixed pre-industrial (1850) forcing used to measure natural internal climate variability and model drift."],
        amip: ["AMIP Atmosphere-Only Run", "Atmosphere-only model experiment driven by observed historical sea surface temperatures and sea ice rather than a coupled ocean."],
        "1pctCO2": ["1% Per Year CO2 Increase", "Idealized experiment where atmospheric CO2 increases by 1% compounded annually to diagnose transient climate response."],
        "abrupt-4xCO2": ["Abrupt 4× CO2 Experiment", "Idealized step-change experiment quadrupling atmospheric CO2 instantaneously to measure equilibrium climate sensitivity."],
        grid_label: ["CMIP7 Grid Identifier", "Metadata code specifying the horizontal grid type/resolution under MIP-DRS7 (for example g110 or g126). Keep on Any unless you need one exact grid."],
        g110: ["Standard Atmosphere / Land Grid", "Common MIP-DRS7 horizontal grid label used for CMIP7 atmosphere and land variables."],
        g126: ["Standard Ocean / Sea-Ice Grid", "Common MIP-DRS7 horizontal grid label used for CMIP7 ocean and sea-ice variables."],
        g108: ["Atmosphere Vector / Wind Grid", "MIP-DRS7 grid label typically used for staggered atmospheric wind components (such as uas)."],
        g124: ["Ocean Vector Grid", "MIP-DRS7 grid label used for staggered ocean current or velocity grid points."],
        g216: ["Alternative CMIP7 Grid", "Specialized MIP-DRS7 horizontal grid definition published by specific modeling centers."],
        source_id: ["Climate Model Identifier", "Official CMIP7 name of the participating climate model (for example UKESM1-3-LL, CanESM6-0-MR, or CNRM-ESM2-1e)."],
        variant_label: ["Ensemble Member Label (RIPF)", "Identifies a single simulation run using r (realization), i (initialization), p (physics), and f (forcing), such as r1i1p1f1."],
        _glb_: ["Global Spatial Domain Tag", "Filename marker showing that official ESGF mirrors store full-globe files before local regional cropping."],
        "intake-esgf": ["Python ESGF Catalog Client", "Official Python package that searches live ESGF-NG STAC catalogs and opens matched CMIP7 datasets directly into xarray."],
        intake_esgf: ["Python ESGF Catalog Client", "Official Python module imported in Step 03 to search ESGF-NG and open CMIP7 datasets directly into xarray."],
        xarray: ["Labeled N-D Array Library (Python)", "Standard Python library for working with multidimensional climate datasets (time, lat, lon) stored in NetCDF4 or Zarr."],
        "ds.isel": ["Index-Based Subsetting (xarray)", "Selects array slices by integer grid index (i, j) instead of coordinate labels. Used automatically for 2D curvilinear ocean and sea-ice grids."],
        "ds.sel": ["Coordinate-Based Subsetting (xarray)", "Selects data directly by latitude, longitude, and date range values on standard 1D rectilinear grids."],
        assign_coords: ["Longitude Coordinate Normalization", "Reassigns longitude coordinates from 0°..360°E into -180°..180°E so regions crossing the Prime Meridian slice seamlessly."],
        to_netcdf: ["Save Local NetCDF4 File", "Writes the cropped regional xarray dataset to a standalone .nc file on your disk."],
        to_dataset_dict: ["Load Matched Catalog Datasets", "Downloads/streams the selected catalog rows into a Python dictionary of xarray Dataset objects."],
        "cdo sellonlatbox": ["CDO Regional Bounding-Box Crop", "Climate Data Operators command that cuts a global .nc file down to lonMin,lonMax,latMin,latMax in one terminal command."],
        sellonlatbox: ["CDO Bounding-Box Operator", "CDO operator syntax sellonlatbox,lonMin,lonMax,latMin,latMax used to crop global NetCDF files locally."],
        esgpull: ["ESGF Command-Line Downloader", "Official CLI utility (v0.10.0+) for managing bulk multi-model CMIP downloads on Linux workstations and HPC clusters."],
        wget: ["Terminal HTTP File Downloader", "Standard command-line tool used in download_cmip7.sh (-c flag resumes interrupted large downloads)."],
        "360_day": ["360-Day Model Calendar", "Some climate models (e.g., UKESM) use 12 equal 30-day months per year; Step 03 clamps dates like Dec 31 to Dec 30 automatically."],
        noleap: ["365-Day (No Leap Year) Calendar", "Model calendar omitting Feb 29; Step 03 clamps leap-day end dates safely before time slicing."],
        NaN: ["Missing / Masked Grid Cell", "Not a Number: appears when a land-only variable is sampled over ocean, or an ocean-only variable is sampled over land."],
        ".nc": ["NetCDF Climate Data File", "Standard binary scientific file format storing gridded climate variables along with units, coordinates, and metadata."],
        Globus: ["High-Speed Scientific File Transfer", "Managed bulk transfer service available via ESGF MetaGrid for moving multi-terabyte ensembles to HPC centers."],
        MetaGrid: ["ESGF MetaGrid Web Portal", "Official ESGF-NG search and Globus transfer web portal supporting Institutional SSO and GitHub sign-in."],
        atmos: ["Atmosphere Realm", "Atmospheric variables (temperature, precipitation, pressure, wind, radiation) defined across both land and ocean."],
        ocean: ["Ocean Realm", "Marine variables (sea surface temperature, sea level height, salinity) masked to ocean grid cells only (-sea)."],
        land: ["Land Surface Realm", "Terrestrial variables (soil moisture, leaf area index) masked to continental land cells only (-lnd)."],
        seaIce: ["Sea Ice Realm", "Polar cryosphere variables (such as sea-ice area fraction) relevant primarily at high latitudes (|lat| >= 58°)."],
        ocnBgchem: ["Ocean Biogeochemistry Realm", "Marine carbon and biogeochemical fluxes (such as ocean CO2 uptake) masked to ocean cells (-sea)."],
        mon: ["Monthly Mean Frequency", "One time step per calendar month (smaller files, ideal for seasonal and long-term trends)."],
        day: ["Daily Frequency", "One time step per day (larger files, needed for heatwaves, heavy rainfall, and extreme-event indices)."],
        tas_tmax: ["Daily Maximum 2m Temperature (Root+Stat)", "CMIP7 branded prefix for daily maximum near-surface air temperature (full code: tas_tmax-h2m-hxy-u)."],
        tas_tmin: ["Daily Minimum 2m Temperature (Root+Stat)", "CMIP7 branded prefix for daily minimum near-surface air temperature (full code: tas_tmin-h2m-hxy-u)."],
        tas_tavg: ["Mean 2m Air Temperature (Root+Stat)", "CMIP7 branded prefix for time-mean near-surface air temperature (full code: tas_tavg-h2m-hxy-u)."],
        mrso: ["Total Soil Moisture Content (Var ID)", "Land-masked (-lnd) total column soil moisture variable (full code: mrso_tavg-u-hxy-lnd)."],
        zos: ["Sea Surface Height Above Geoid (Var ID)", "Ocean-masked (-sea) dynamic sea level height variable (full code: zos_tavg-u-hxy-sea)."],
        tos: ["Sea Surface Temperature (Var ID)", "Ocean-masked (-sea) sea surface temperature variable (full code: tos_tavg-u-hxy-sea)."],
        siconc: ["Sea-Ice Area Percentage (Var ID)", "Polar sea-ice concentration variable in % (full code: siconc_tavg-u-hxy-u)."],
        fgco2: ["Ocean Surface CO2 Flux (Var ID)", "Ocean-masked (-sea) downward mass flux of CO2 into the ocean (full code: fgco2_tavg-u-hxy-sea)."],
        "Natural Earth": ["Natural Earth Projection", "Compromise pseudocylindrical world projection designed to minimize distortion of both continental shapes and areas."],
        Equirectangular: ["Equirectangular (Plate Carrée) Projection", "Simple straight-line latitude/longitude grid where bounding boxes align with horizontal and vertical screen edges."],
        "ACCESS-ESM1-6": ["ACCESS-ESM1-6 (CSIRO · Australia)", "Australian Community Climate and Earth System Simulator v1.6 developed by CSIRO and the ACCESS Consortium."],
        "CanESM6-0-MR": ["CanESM6-0-MR (CCCma · Canada)", "Canadian Earth System Model v6.0 (medium resolution) developed by Environment and Climate Change Canada."],
        "UKCM2-0-LL": ["UKCM2-0-LL (UKNCSP · United Kingdom)", "UK Climate Model v2.0 (low-resolution atmosphere/ocean) developed by the UK Met Office and NERC."],
        "UKESM1-3-LL": ["UKESM1-3-LL (UKNCSP · United Kingdom)", "UK Earth System Model v1.3 coupling physical climate with interactive biogeochemistry, aerosols, and land carbon."]
      },
      decoder: {
        roots: {
          tas: "Air temperature",
          pr: "Precipitation",
          psl: "Sea-level pressure",
          uas: "Eastward wind",
          rsds: "Surface solar radiation",
          tos: "Sea surface temperature",
          zos: "Sea surface height",
          sos: "Sea surface salinity",
          mrso: "Soil moisture",
          lai: "Leaf area index",
          siconc: "Sea-ice concentration",
          fgco2: "Ocean CO2 flux"
        },
        stats: {
          tavg: "Mean",
          tmax: "Daily max",
          tmin: "Daily min",
          tsum: "Sum",
          tpt: "Instantaneous"
        },
        levels: {
          h2m: "2m height",
          h10m: "10m height",
          u: "Surface"
        },
        grids: {
          hxy: "2D grid"
        },
        masks: {
          u: "Everywhere",
          sea: "Ocean only",
          lnd: "Land only"
        },
        brandedTitle: "{root} · {stat}",
        brandedFmt: "{level} · {grid} · {mask}",
        variantTitle: "Ensemble member {code}",
        variantFmt: "Run #{r} · Init #{i} · Physics #{p} · Forcing #{f}"
      }
    },

    pt: {
      htmlLang: "pt-BR",
      pageTitle: "CMIP7 Area Explorer · Portal ESGF-NG",
      subtitle: "Visualize, filtre e baixe dados de projeções climáticas de última geração.",
      navExplorer: "Explorador de Área",
      navGuides: "Guias",
      switchToDark: "Alternar para Modo Escuro",
      switchToLight: "Alternar para Modo Claro",
      step01Title: "Selecionar Área Geográfica",
      projNE: "Natural Earth",
      projEq: "Equiretangular",
      toolDraw: "Desenhar Caixa",
      toolPan: "Mover Mapa",
      btnGlobal: "Global",
      btnGlobalTitle: "Selecionar globo inteiro (-90..90, -180..180)",
      zoomIn: "Aumentar zoom",
      zoomOut: "Diminuir zoom",
      zoomReset: "Redefinir zoom e posição",
      layersTitle: "Camadas do mapa (Atlas e Satélite)",
      mapType: "Tipo de Mapa",
      layerAtlas: "Atlas",
      layerSatellite: "Satélite",
      mapDetails: "Detalhes do Mapa",
      bordersLabels: "Fronteiras e Rótulos",
      latLonGrid: "Grade Lat/Lon",
      attribAtlas: "Natural Earth 1:50m (Domínio Público)",
      attribSatellite: "Imagens: Copernicus Sentinel-2 Cloudless (EOX) · CC-BY-4.0",
      hudDefault: "Lat: — , Lon: —",
      hudOcean: "Oceano",
      hudDoubleClick: "2× clique para selecionar",
      regionsLabel: "Regiões:",
      presetSouthAmerica: "América do Sul",
      presetAmazon: "Bacia Amazônica",
      presetNorthAmerica: "América do Norte",
      presetEurope: "Europa",
      presetMediterranean: "Mediterrâneo",
      presetAfrica: "África",
      presetEastAsia: "Leste Asiático",
      presetAustraliaNZ: "Austrália e NZ",
      presetNino34: "Niño 3.4",
      presetNorthAtlantic: "Atlântico Norte",
      presetArctic: "Ártico",
      boundsHeading: "Limites e Diagnóstico da Área",
      latMin: "Latitude (Mín.)",
      latMax: "Latitude (Máx.)",
      lonMin: "Longitude (Mín.)",
      lonMax: "Longitude (Máx.)",
      latInputTitle: "Aceita -90..90 ou N/S (ex.: 90 S, 23,5°N)",
      lonInputTitle: "Aceita -180..180, L/O/E/W (ex.: 45 O, 45 W) ou 0..360",
      coordFormatHint: "Aceita -90, 90 S, 45 W/O ou 0–360",
      countrySearchPlaceholder: "Ir para país (ex.: Brasil, Espanha, Japão)...",
      noCountryMatch: "Nenhum país encontrado",
      eligibilityHeading: "Resumo de Elegibilidade Regional",
      areaStatLabel: "Área",
      gridCellsLabel: "Células de Grade 1°×1°",
      gridCellsTooltip: "Contagem de referência na resolução de 1°×1°; as grades nativas dos modelos CMIP7 variam conforme o modelo",
      surfaceSplitTooltip: "Estimativa obtida a partir de uma grade de amostragem 21×21 sobre a caixa selecionada",
      primaryLandmassTooltip: "Limites da massa continental principal (exclui cruzamento do antimeridiano ou territórios ultramarinos distantes)",
      surfacePrefix: "Superfície:",
      surfaceMixedShort: "Mista",
      surfaceLand: "Somente Terra",
      surfaceOcean: "Somente Oceano",
      landWord: "Terra",
      oceanWord: "Oceano",
      intersectingLabel: "Territórios incluídos: ",
      openOcean: "Oceano Aberto (águas internacionais)",
      moreCount: "+{n} outros",
      twoPathTitle: "Duas formas de obter esta área ({pct}% do globo):",
      twoPathTitleDefault: "Duas formas de obter esta área:",
      pathATitle: 'A. Recorte regional pronto <span class="rec-tag">Recomendado</span>',
      pathADesc: 'Exporte e execute o script Python do Passo 03 em sua máquina para baixar um arquivo <span class="mono">.nc</span> recortado para sua região.',
      pathBTitle: "B. Arquivos NetCDF globais / wget",
      pathBDesc: 'Os servidores oficiais da ESGF hospedam arquivos globais (<span class="mono">_glb_</span>). Baixe diretamente ou via <span class="mono">wget</span> e recorte localmente com <span class="mono">cdo sellonlatbox</span>.',
      step02Title: "Selecionar Variável e Buscar Dados",
      step02Desc: "Escolha uma variável climática e um cenário para encontrar conjuntos de dados disponíveis.",
      domainAll: "Todos os Domínios",
      domainAtmos: "Atmosfera (atmos)",
      domainOcean: "Oceano (ocean)",
      domainLand: "Superfície Terrestre (land)",
      domainSeaIce: "Gelo Marinho (seaIce)",
      domainOcnBgchem: "Biogeoquímica Oceânica (ocnBgchem)",
      expHistorical: "historical (1850–2021)",
      expEsmHist: "esm-hist (Baseado em emissões)",
      expScenVl: "scen7-vl (ScenarioMIP Muito Baixo)",
      expScenM: "scen7-m (ScenarioMIP Médio)",
      expScenH: "scen7-h (ScenarioMIP Alto)",
      expAmip: "amip (Somente atmosfera)",
      expPiControl: "piControl (Pré-industrial)",
      exp1pct: "1pctCO2 (Idealizado)",
      expAbrupt: "abrupt-4xCO2 (Idealizado)",
      gridAny: "Qualquer grid_label CMIP7",
      gridG110: "g110 (Padrão Atmosfera/Terra)",
      gridG126: "g126 (Padrão Oceano)",
      gridG108: "g108 (Vetor/vento atmosférico)",
      gridG124: "g124 (Vetor oceânico)",
      startDateTitle: "Data inicial (AAAA-MM-DD)",
      endDateTitle: "Data final (AAAA-MM-DD)",
      thVarId: "Var ID",
      thBranded: "Nome CMIP7 (Branded)",
      thDesc: "Descrição",
      thRealm: "Domínio (Máscara)",
      thFreq: "Freq.",
      thCmip6: "Legado CMIP6",
      thAreaStatus: "Status na Área",
      varDescs: {
        tas: "Temperatura do Ar Próximo à Superfície (média 2m)",
        tasmax: "Temperatura Máxima Diária do Ar (2m)",
        tasmin: "Temperatura Mínima Diária do Ar (2m)",
        pr: "Fluxo de Precipitação",
        psl: "Pressão ao Nível do Mar",
        uas: "Vento Zonal Próximo à Superfície (10m)",
        rsds: "Radiação de Ondas Curtas Incidente na Superfície",
        tos: "Temperatura da Superfície do Mar",
        zos: "Altura da Superfície do Mar Acima do Geoide",
        sos: "Salinidade da Superfície do Mar",
        mrso: "Conteúdo Total de Umidade do Solo",
        lai: "Índice de Área Foliar",
        siconc: "Percentual de Área de Gelo Marinho",
        fgco2: "Fluxo Descendente de Massa de CO2 na Superfície"
      },
      eligPolarOk: "Disponível (mar polar)",
      eligPolarNo: "Pouco/sem gelo marinho",
      eligLandOk: "Disponível (terra)",
      eligLandNo: "Sem terra na caixa",
      eligOceanOk: "Disponível (oceano)",
      eligOceanNo: "Sem oceano na caixa",
      eligOk: "Disponível",
      btnScanEsgf: "Consultar Datasets ESGF-NG",
      page50: "50 por página",
      page100: "100 por página",
      page200: "200 por página",
      pageAll: "Carregar todos",
      autoQueryLabel: "Consultar automaticamente ao mudar filtros",
      statusReady: 'Pronto para consultar <span class="mono">discovery.east.esgf.io/search</span>',
      statusQuerying: '<span class="muted">Consultando STAC ESGF-NG para <span class="mono">{branded}</span> ({exp})...</span>',
      statusZero: '<span class="warn-text">0 datasets encontrados</span> para <span class="mono">{branded}</span> em <span class="mono">{exp}</span> (tente <span class="mono">scen7-vl</span>, <span class="mono">scen7-h</span>, <span class="mono">historical</span> ou <span class="mono">esm-hist</span>).',
      statusMatched: '<span class="ok-text">{total} datasets encontrados</span> via <span class="mono">{host}</span> (exibindo {shown}).',
      statusLoadingMore: '<span class="muted">Carregando {loaded} / {total} datasets...</span>',
      statusLoadErr: '<span class="warn-text">Erro ao carregar próxima página ({msg}).</span>',
      statusStoppedErr: '<span class="warn-text">Carregamento interrompido ({msg}). Exibindo {shown}.</span>',
      statusFetchUnavail: '<span class="warn-text">Consulta direta indisponível no navegador ({msg}).</span> Use <span class="mono">scripts/cmip7_check_area.py</span> no terminal.',
      allLoaded: "Todos carregados ({n})",
      allFreqs: "Todas as freqs.",
      searchPlaceholder: "Filtrar modelo, variante, grade...",
      thModel: "Modelo (source_id)",
      thExpVar: "Experimento / Variante",
      thBrandedVar: "Variável Padronizada",
      thFreqGrid: "Freq. · Grade",
      thTimeSpan: "Período",
      thSize: "Tamanho",
      thFiles: "Arquivos",
      noMatchFilter: "Nenhum dataset carregado corresponde ao filtro atual.",
      btnHide: "Ocultar",
      btnFiles: "Arquivos",
      drawerNote: '<strong style="color:var(--fg);">Os servidores oficiais da ESGF armazenam apenas arquivos globais (<span class="mono">_glb_</span>).</strong> Para obter somente sua área (<span class="mono">{latMin}°..{latMax}°N, {lonMin}°..{lonMax}°E</span>), exporte e execute o script Python do Passo 03 em sua máquina ou recorte após o download.',
      fullGlobePill: "Globo Inteiro",
      downloadGlobalNc: "Baixar .nc Global ↗",
      cropAfterDownload: "Recortar após o download:",
      btnCopyCdo: "Copiar CDO",
      noHttpAssets: "Nenhum arquivo HTTP listado.",
      paginationSummary: "Carregados {loaded} de {total} datasets correspondentes",
      loadingText: "Carregando...",
      btnLoadNext: "Carregar Próximos {n}",
      btnLoadAllRem: "Carregar Todos os Restantes ({n})",
      cartLabel: "Carrinho de Download:",
      cartSummary: "{n} dataset(s) · {files} arquivo(s) NetCDF global(is) · {size}",
      cartSummaryZero: "0 datasets selecionados",
      btnCartPy: "Recorte Python (.py) · Somente Área ★",
      btnCartWget: "wget (.sh) · Arquivos Globais",
      btnClearCart: "Limpar Carrinho",
      step03Title: "Exportar Script de Download e Recorte Regional",
      selectionLabel: "Seleção:",
      codeTabPython: "Recorte Python ★",
      codeTabStac: "STAC API (cURL)",
      codeTabCli: "ESGpull / CDO CLI",
      codeOtherMethods: "Outros métodos",
      codeOptPyTitle: "Recorte Python ★ (Recomendado)",
      codeOptPyDesc: "Baixa e recorta apenas sua região em um arquivo .nc local. Ideal para a maioria dos pesquisadores e estudantes.",
      codeOptStacTitle: "STAC API (cURL)",
      codeOptStacDesc: "Retorna metadados JSON brutos e URLs do catálogo. Ideal para desenvolvedores e pipelines shell/jq.",
      codeOptCliTitle: "ESGpull / CDO CLI",
      codeOptCliDesc: "Comandos de terminal para download em massa e recorte com CDO. Ideal para clusters Linux/HPC e múltiplos modelos.",
      btnDownloadPy: "Baixar .py",
      btnDownloadSh: "Baixar .sh",
      btnCopy: "Copiar",
      btnCopied: "Copiado!",
      visualGuidePdf: "docs/CMIP7_Area_Explorer_Visual_Guide_PT-BR.pdf",
      visualGuideTitle: "Guia Visual do Usuário",
      visualGuideDesc: "Manual ilustrado em PDF sobre seleção de áreas, variáveis CMIP7, consultas STAC na ESGF-NG e scripts de recorte local.",
      visualGuideCta: "Abrir Guia Visual ↗",
      guide01Title: "Como Funciona o Acesso aos Dados CMIP7",
      guide01Body: `
        <li><strong style="color:var(--fg);">Busca moderna em catálogo STAC:</strong> O CMIP7 substitui os nós legados da ESGF por APIs STAC prontas para nuvem (<span class="mono">discovery.east.esgf.io</span>, <span class="mono">api.stac.esgf.ceda.ac.uk</span>).</li>
        <li><strong style="color:var(--fg);">Login institucional / GitHub (sem OpenID):</strong> Quando necessário no MetaGrid (<span class="mono">metagrid.esgf-west.org</span>), autentique-se via SSO institucional ou GitHub.</li>
        <li><strong style="color:var(--fg);">Arquivos globais + recorte local em Python:</strong> Os servidores oficiais da ESGF hospedam arquivos <span class="mono">.nc</span> globais sob licença <strong>CC-BY-4.0</strong>. Esta ferramenta gera um script <span class="mono">intake-esgf</span> + <span class="mono">xarray</span> que recorta exatamente a sua caixa e salva um arquivo NetCDF4 regional.</li>`,
      guide02Title: "Sintaxe das Variáveis Padronizadas CMIP7",
      guide02Intro: 'Em vez dos prefixos de tabela do CMIP6 como <span class="mono">day.tasmax</span>, o CMIP7 coloca a variável física raiz primeiro, seguida por sufixos estruturados:',
      guide02Body: `
        <li><span class="mono" style="color:var(--fg);">tas</span>: variável raiz (temperatura do ar; <span class="mono">pr</span> = precipitação, <span class="mono">tos</span> = temperatura da superfície do mar)</li>
        <li><span class="mono" style="color:var(--fg);">tmax / tavg</span>: estatística temporal (máxima diária vs. média temporal)</li>
        <li><span class="mono" style="color:var(--fg);">h2m</span>: coordenada vertical (altura de 2 m; <span class="mono">u</span> = superfície/sem nível)</li>
        <li><span class="mono" style="color:var(--fg);">u / sea / lnd</span>: máscara de área horizontal (global sem máscara, somente oceano ou somente terra)</li>`,
      guide03Title: "Grades e Experimentos Padronizados",
      guide03Body: `
        <li><strong style="color:var(--fg);">Rótulos de grade (<span class="mono">grid_label</span>):</strong> Códigos como <span class="mono">g110</span> (atmosfera/terra) ou <span class="mono">g126</span> (oceano) identificam definições de grade MIP-DRS7. Deixe em <strong>Qualquer</strong>, a menos que esteja comparando uma grade específica.</li>
        <li><strong style="color:var(--fg);">Experimentos principais e ScenarioMIP:</strong> Inclui <span class="mono">historical</span>, <span class="mono">esm-hist</span> (guiado por emissões), <span class="mono">piControl</span>, <span class="mono">amip</span>, simulações idealizadas de CO₂ e projeções <span class="mono">scen7-vl</span> / <span class="mono">scen7-m</span> / <span class="mono">scen7-h</span>.</li>`,
      guide04Title: "Escolhendo o Fluxo de Download",
      guide04Body: `
        <li><strong style="color:var(--fg);">Apenas recorte regional:</strong> Clique em <strong style="color:var(--fg);">Baixar .py</strong> (ou <strong style="color:var(--fg);">Copiar</strong>) em <strong style="color:var(--fg);">Recorte Python ★</strong> no Passo 03 e execute localmente em Python para salvar um arquivo <span class="mono">.nc</span> recortado.</li>
        <li><strong style="color:var(--fg);">Arquivos NetCDF globais diretos:</strong> Use <strong style="color:var(--fg);">Baixar .nc Global ↗</strong> ou <strong style="color:var(--fg);">wget (.sh)</strong> e depois recorte localmente com <span class="mono">cdo sellonlatbox,...</span>.</li>
        <li><strong style="color:var(--fg);">Fluxos avançados / HPC:</strong> Abra <strong style="color:var(--fg);">Outros métodos ▾</strong> no Passo 03 para consultas <span class="mono">STAC API (cURL)</span>, CLI <span class="mono">ESGpull</span> (<span class="mono">v0.10.0+</span>) ou <strong>Globus</strong> via <a href="https://metagrid.esgf-west.org/" target="_blank" rel="noopener noreferrer">ESGF MetaGrid</a>.</li>`,
      glossaryTitle: "Glossário",
      thAcronym: "Sigla",
      thMeaning: "Significado",
      thExplanation: "Explicação",
      glossary: [
        ["AMIP", "Projeto de Intercomparação de Modelos Atmosféricos", "Experimento climático padronizado com modelos apenas atmosféricos forçados por temperatura da superfície do mar e gelo marinho observados."],
        ["API", "Interface de Programação de Aplicações", "Interface de software estruturada que permite a scripts e aplicações web consultar catálogos ESGF-NG em tempo real."],
        ["CC-BY-4.0", "Creative Commons Atribuição 4.0 Internacional", "Licença aberta sob a qual os dados dos modelos CMIP7 são publicados, exigindo atribuição aos grupos de modelagem."],
        ["CDO", "Climate Data Operators", 'Conjunto de ferramentas de linha de comando para manipular dados climáticos em grade, usado via <span class="mono">sellonlatbox</span> para recortar arquivos NetCDF globais localmente.'],
        ["CLI", "Interface de Linha de Comando", 'Interface textual de terminal usada para executar ferramentas como <span class="mono">esgpull</span>, <span class="mono">cdo</span> e scripts Python independentes.'],
        ["CMIP7", "Projeto de Intercomparação de Modelos Acoplados — Fase 7", "Sétima fase do programa global do WCRP que coordena experimentos padronizados de modelos climáticos e divulgação de dados."],
        ["CMIP7-AFT", "CMIP7 Assessment Fast Track", "Simulações prioritárias do CMIP7 publicadas antes do acervo completo para subsidiar as próximas avaliações climáticas internacionais."],
        ["CMIP-IPO", "Escritório Internacional de Projetos do CMIP", "Escritório de coordenação internacional que apoia a governança, os padrões técnicos e a comunicação da comunidade CMIP."],
        ["CMOR", "Climate Model Output Rewriter", "Biblioteca de software e convenção de formatação tradicionalmente utilizada para padronizar variáveis e metadados de modelos climáticos."],
        ["CORS", "Compartilhamento de Recursos de Origem Cruzada", "Mecanismo de segurança do navegador habilitado pelos endpoints STAC da ESGF-NG para que esta página consulte dados diretamente."],
        ["cURL", "Client URL", "Utilitário de linha de comando para transferência de dados via HTTP/HTTPS, usado no Passo 03 para enviar consultas ao catálogo STAC."],
        ["ENSO", "El Niño–Oscilação Sul", "Principal oscilação acoplada oceano–atmosfera no Pacífico tropical, monitorada em regiões como a caixa Niño 3.4."],
        ["EOX", "EOX IT Services", "Provedor de serviços geoespaciais que hospeda o mosaico aberto de imagens de satélite Copernicus Sentinel-2 Cloudless usado no mapa."],
        ["ESA", "Agência Espacial Europeia", "Organização espacial europeia que opera os satélites Copernicus Sentinel-2 responsáveis pelas imagens da camada Satélite."],
        ["ESGF", "Earth System Grid Federation", "Infraestrutura federada global de dados que armazena e distribui as simulações climáticas do CMIP em todo o mundo."],
        ["ESGF-NG", "Earth System Grid Federation — Nova Geração", "Arquitetura modernizada da ESGF construída em torno de APIs STAC voltadas para nuvem e autenticação única federada."],
        ["ESM", "Modelo do Sistema Terrestre", 'Modelo climático abrangente usado em simulações como <span class="mono">esm-hist</span>, acoplando a física climática ao ciclo do carbono.'],
        ["HPC", "Computação de Alto Desempenho", "Clusters de supercomputação e estações institucionais usados para baixar e processar grandes conjuntos de arquivos NetCDF."],
        ["IAG/USP", "Instituto de Astronomia, Geofísica e Ciências Atmosféricas / Universidade de São Paulo", "Instituto acadêmico e universidade no Brasil onde o CMIP7 Area Explorer foi desenvolvido."],
        ["JSON", "JavaScript Object Notation", "Formato textual leve usado pelas APIs STAC para retornar metadados de datasets, extensões espaciais e links de arquivos."],
        ["MIP-DRS7", "Sintaxe de Referência de Dados MIP para o CMIP7", "Padrão oficial de metadados e nomenclatura do CMIP7 que define variáveis padronizadas, rótulos de grade, domínios e diretórios."],
        ["MIT", "Licença MIT (Massachusetts Institute of Technology)", "Licença permissiva de software livre que rege a aplicação web CMIP7 Area Explorer e seu script auxiliar."],
        ["NetCDF4", "Network Common Data Form (Versão 4)", "Formato binário científico baseado em HDF5 usado no CMIP para armazenar variáveis climáticas multidimensionais em grade."],
        ["OpenID", "Open Identity (Autenticação Legada da ESGF)", "Antigo sistema de login federado dos portais ESGF legados, substituído por SSO institucional e GitHub na ESGF-NG."],
        ["ScenarioMIP", "Projeto de Intercomparação de Modelos de Cenários", 'Atividade do CMIP que define experimentos futuros de emissões e projeções socioeconômicas como <span class="mono">scen7-vl</span>, <span class="mono">scen7-m</span> e <span class="mono">scen7-h</span>.'],
        ["SSO", "Autenticação Única (Single Sign-On)", "Autenticação moderna institucional ou via GitHub usada no ESGF MetaGrid para transferências em larga escala via Globus."],
        ["STAC", "Catálogo de Ativos Espaço-Temporais", "Especificação aberta de catálogo geoespacial que permite filtrar rapidamente datasets climáticos por área, período e propriedades do modelo."],
        ["WCRP", "Programa Mundial de Pesquisa Climática", "Órgão científico internacional que coordena o CMIP e pesquisas globais sobre variabilidade e projeções climáticas."],
        ["WGS84", "Sistema Geodésico Mundial de 1984", "Sistema padrão de referência geográfica em latitude/longitude usado para caixas delimitadoras e camadas de satélite."],
        ["Zarr", "Formato de Matrizes em Blocos Zarr", 'Formato otimizado para nuvem suportado em conjunto com NetCDF pelas bibliotecas <span class="mono">xarray</span> e <span class="mono">intake-esgf</span>.']
      ],
      faqTitle: "Perguntas Frequentes",
      btnExpandAll: "Expandir Tudo",
      btnCollapseAll: "Recolher Tudo",
      faqs: [
        [
          "01",
          "Como seleciono um país, região ou área personalizada no mapa?",
          'Você pode delimitar uma área de quatro maneiras: arraste uma caixa no mapa, dê <strong>duplo clique em qualquer país</strong> no Explorador de Área (ou clique simples na <strong>Prévia de Aquecimento</strong>), digite o nome de um país no campo <strong>Ir para país</strong> ou informe coordenadas exatas em <span class="mono">±180°</span>, <span class="mono">N/S/E/W</span> (ex.: <span class="mono">90 S</span>, <span class="mono">45 O</span>) ou <span class="mono">0–360°</span>.'
        ],
        [
          "02",
          "Não sei qual variável ou cenário CMIP7 baixar. Por onde devo começar?",
          'Abra a aba <strong>Início Rápido</strong> e responda às três perguntas rápidas (tema climático, experiência e janela temporal) ou escolha um cartão em <strong>Explorar por Tema</strong>. Clicar em <strong>Carregar no Explorador</strong> preenche automaticamente variável, experimento e datas no Passo 02 mantendo sua caixa no mapa.'
        ],
        [
          "03",
          "Como funciona a Prévia de Aquecimento e esses dados do CMIP7 são reais?",
          'Sim. A <strong>Prévia de Aquecimento</strong> exibe variações reais da temperatura do ar multimodelos (<span class="mono">tas_tavg-h2m-hxy-u</span> em relação a <span class="mono">1985–2014</span>) calculadas a partir de rodadas CMIP7-AFT ao vivo na ESGF-NG. Você pode alternar entre <span class="mono">2030–2050</span> e <span class="mono">2070–2100</span>, deslizar ou reproduzir o timelapse <span class="mono">2025–2100</span>, alternar para o <strong>Globo 3D</strong>, dar zoom e clicar em <strong>Baixar dados CMIP7 desta região</strong>.'
        ],
        [
          "04",
          "Como baixo um arquivo NetCDF recortado apenas para a minha região?",
          'Os servidores oficiais da ESGF-NG hospedam apenas arquivos globais (<span class="mono">_glb_</span>) em NetCDF4. Para salvar somente sua área, clique em <strong>Baixar .py</strong> em <strong>Recorte Python ★</strong> no Passo 03 e execute localmente (<span class="mono">intake-esgf</span> + <span class="mono">xarray</span>). O script trata automaticamente longitudes <span class="mono">0..360</span>, grades oceânicas curvilíneas 2D (<span class="mono">ds.isel</span>) e calendários <span class="mono">360_day</span>.'
        ],
        [
          "05",
          'O que significam siglas e códigos como <span class="mono">tas_tmax-h2m-hxy-u</span>, <span class="mono">scen7-m</span> ou <span class="mono">ds.isel</span>?',
          'Passe o mouse ou toque em qualquer sigla sublinhada, código de variável CMIP7, cenário do ScenarioMIP, nome de modelo ou comando Python/CDO em qualquer lugar do site (incluindo tabelas e a caixa de código do Passo 03) para ver a explicação na hora, ou pesquise os 30 termos no <strong>Glossário</strong> abaixo.'
        ],
        [
          "06",
          'Por que a busca retornou 0 datasets ou exibiu um aviso como <span class="mono">⚠ Sem oceano na caixa</span>?',
          'Os avisos de área indicam antecipadamente quando uma variável mascarada (<span class="mono">-sea</span> ou <span class="mono">-lnd</span>) retornaria células vazias (<span class="mono">NaN</span>) na sua caixa. Se uma busca ao vivo na ESGF-NG retornar zero resultados, deixe <span class="mono">grid_label</span> em <strong>Qualquer</strong> e teste experimentos centrais (<span class="mono">historical</span>, <span class="mono">scen7-vl</span>, <span class="mono">scen7-h</span>), pois as simulações CMIP7-AFT seguem sendo publicadas progressivamente.'
        ],
        [
          "07",
          "Preciso de conta, OpenID ou chave de API para usar o portal ou baixar arquivos?",
          'Não é necessário cadastro nem chave de API para navegar, visualizar prévias ou baixar arquivos NetCDF públicos via HTTPS. O antigo ESGF OpenID foi descontinuado; você só precisa de SSO institucional ou GitHub se for transferir grandes conjuntos via Globus no <a href="https://metagrid.esgf-west.org/" target="_blank" rel="noopener noreferrer">ESGF MetaGrid</a>.'
        ],
        [
          "08",
          "Quais licenças regem os dados CMIP7 e esta aplicação, e como devo citá-la?",
          'Todos os dados dos modelos CMIP7 são distribuídos sob licença <strong>Creative Commons Atribuição 4.0 (<span class="mono">CC-BY-4.0</span>)</strong>; cite os grupos de modelagem participantes, os DOIs na ESGF-NG e o artigo de referência do CMIP7 (<a href="https://doi.org/10.5194/gmd-18-6671-2025" target="_blank" rel="noopener noreferrer">Dunne et al., 2025</a>). O <strong>CMIP7 Area Explorer</strong> tem código aberto (<a href="https://github.com/mgpcamargo/cmip7-area-explorer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Licença MIT</a>), foi desenvolvido no IAG/USP e está arquivado no Zenodo (<a href="https://doi.org/10.5281/zenodo.24599748" target="_blank" rel="noopener noreferrer"><span class="mono">10.5281/zenodo.24599748</span></a>); clique em <a href="#cite" onclick="openCiteModal(event)">Como Citar</a> no rodapé para copiar APA ou BibTeX.'
        ]
      ],
      footerSecondary: 'Desenvolvido por <strong>Marcelo G. P. Camargo</strong> · Depto. de Ciências Atmosféricas (IAG/USP) · <a href="https://github.com/mgpcamargo/cmip7-area-explorer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Licença MIT</a> · <a href="#cite" onclick="openCiteModal(event)">Como Citar</a> · Os dados dos modelos CMIP7 são licenciados sob <strong>CC-BY-4.0</strong>.',
      citeModalTitle: "Como Citar",
      citeCmipTitle: "1. Citando o CMIP7 e os Dados (CC-BY-4.0)",
      citeCmipBody: "Todos os dados dos modelos CMIP7 são licenciados sob <strong>CC-BY-4.0</strong>. Cite os grupos de modelagem participantes, os DOIs dos conjuntos na ESGF-NG e o artigo de referência do CMIP7:",
      citeCmipLink: "Guia CMIP7 ↗",
      citeAppTitle: "2. Citando o CMIP7 Area Explorer (Opcional)",
      citeAppNote: "Se este portal ou seus scripts ajudaram no seu fluxo de trabalho, você pode citá-lo usando o DOI do Zenodo abaixo:",
      btnCopyApa: "Copiar APA",
      btnCopyBibtex: "Copiar BibTeX",
      btnZenodoDoi: "DOI no Zenodo ↗",
      navQuickStart: "Início Rápido",
      navPreview: "Prévia de Aquecimento",
      prevTitle: "Prévia de Aquecimento Projetado CMIP7 (ΔT)",
      prevSubtitle: 'Variação real da temperatura do ar multimodelos CMIP7-AFT (<span class="mono">tas_tavg-h2m-hxy-u</span>) em relação a <span class="mono">1985–2014</span>.',
      prevView2D: "Mapa 2D",
      prevView3D: "Globo 3D",
      prevSpin: "Girar",
      prevPlay: "Reproduzir",
      prevPause: "Pausar",
      prevScaleLabel: "ΔT (°C):",
      prevOpacity: "Opacidade",
      prevSideTitle: "Resumo Regional de Aquecimento",
      prevModelsTitle: "Modelos CMIP7-AFT Participantes",
      prevKeepInMind: "Prévia calculada em grade de 3° a partir de rodadas mensais publicadas do CMIP7-AFT (base 1985–2014). Baixe recortes completos no Explorador de Área para análises formais.",
      prevBtnDownload: "Baixar dados CMIP7 desta região →",
      prevHud2D: "Clique num país ou arraste caixa · Roda dá zoom (Shift+Arrastar move)",
      prevHud3D: "Arraste para girar · Roda dá zoom · Clique num país para selecionar",
      prevHud2DMobile: "Toque num país · Arraste · Pinça para zoom",
      prevHud3DMobile: "Arraste p/ girar · Pinça p/ zoom · Toque país",
      prevHudPoint: "Lat: {lat}°, Lon: {lon}° · ΔT: {dt}",
      prevHudPointCountry: "Lat: {lat}°, Lon: {lon}° · {country} · ΔT: {dt} (clique para selecionar)",
      prevYearLabel: "Ano {yr} (média 11 anos)",
      prevGlobalMean: "Média global: {val}",
      prevRangeMulti: "Faixa entre modelos: {min} a {max} ({n} modelos)",
      prevRangeSingle: "1 modelo publicado na ESGF-NG para este cenário ({model})",
      prevMetaFoot: "Fonte: CMIP7-AFT ao vivo na ESGF-NG ({n} modelos · base 1985–2014 · reproduzível via scripts/build_cmip7_preview.py).",
      prevAttrib: "CMIP7-AFT real ({n} modelos) · ESGF-NG",
      prevToastLoaded: "Carregado {region} ({scen} · {window}) no Explorador de Área.",
      step02QuickStartLink: "Não sabe o que escolher? Abrir Início Rápido →",
      glossaryTip: "Dica: Passe o mouse ou toque em qualquer sigla ou código sublinhado no portal para ver a explicação na hora.",
      glossarySearchPlaceholder: "Buscar siglas (ex.: STAC, CDO, ESM)...",
      glossaryBrowseAll: "Ver todos ▾",
      glossaryHideList: "Ocultar lista ▴",
      glossaryNoMatch: "Nenhum termo do glossário corresponde à busca.",
      popKindGlossary: "Glossário",
      popKindControl: "Ajuda do Filtro",
      popKindBranded: "Variável Padronizada CMIP7",
      popKindVariant: "Membro do Conjunto CMIP",
      popKindTech: "Termo Técnico / Código",
      qsTitle: "Não sabe o que baixar?",
      qsSubtitle: "Responda três perguntas rápidas para receber um ponto de partida prático no CMIP7 e aplique direto no Explorador de Área mantendo seu recorte no mapa.",
      qsQ1: "1. Qual pergunta você quer responder?",
      qsQ2: "2. Qual sua experiência com dados climáticos?",
      qsQ3: "3. Período de interesse?",
      qsTopicsTitle: "Explorar por Tema",
      qsTopicsDesc: "Escolha um tema climático comum para preencher automaticamente variável, experimento e período no Passo 02.",
      qsChecklistKicker: "Roteiro Sugerido de Download",
      qsBtnApply: "Aplicar no Explorador →",
      qsBtnLoadTopic: "Carregar no Explorador →",
      qsStep1Title: "1. Variável e Referência",
      qsStep2Title: "2. Período e Cenário",
      qsStep3Title: "3. Uso de Conjunto (Ensemble)",
      qsKeepInMind: "Vale lembrar:",
      qsVarLabel: "Variável:",
      qsPairLabel: "Par sugerido:",
      qsToastLoaded: "Carregado: {title} ({varCode} · {exp}). Sua área no mapa foi mantida.",
      qsRoles: {
        planner: "Planejamento e Impacto",
        student: "Estudante / Disciplina",
        researcher: "Pesquisa Climática"
      },
      qsTimes: {
        hist: "Referência Histórica (1985–2014)",
        near: "Médio Prazo (2030–2050)",
        late: "Fim do Século (2070–2100)"
      },
      qsGoals: {
        heat: {
          chip: "Ondas de Calor",
          title: "Ondas de Calor e Resfriamento Urbano",
          level: "Planejamento e Impacto",
          varKey: "tasmax",
          varCode: "tas_tmax-h2m-hxy-u",
          varSummary: "Temperatura máxima diária do ar a 2 m.",
          realmTag: "atmos (u)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Temperatura máxima diária a 2 m para avaliar dias de calor extremo em relação ao período histórico.",
          keepInMind: {
            planner: "Modelos globais (~100 km por célula) suavizam ilhas de calor em escala de bairro. Compare anomalias em relação a 1985–2014 usando 3 a 5 modelos e considere downscaling local para obras.",
            student: "Baixe o experimento historical (1985–2014) e o cenário futuro do mesmo modelo para calcular anomalias de temperatura corretamente.",
            researcher: "Confira a disponibilidade diária entre diferentes source_ids no Passo 02 e combine tas_tmax com tas_tmin para analisar a amplitude térmica diurna."
          }
        },
        flood: {
          chip: "Chuvas Extremas",
          title: "Chuvas Extremas e Triagem de Cheias",
          level: "Planejamento e Impacto",
          varKey: "pr",
          varCode: "pr_tavg-u-hxy-u",
          varSummary: "Fluxo de precipitação em superfície (mensal ou diário).",
          realmTag: "atmos (u)",
          defaultExp: "scen7-h",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Fluxo de precipitação para examinar mudanças em estações chuvosas e risco de eventos intensos na região.",
          keepInMind: {
            planner: "Modelos globais parametrizam tempestades convectivas e subestimam enxurradas localizadas. Trate os dados brutos como sinal regional, não como curva de drenagem urbana.",
            student: "No CMIP a precipitação vem em kg m-2 s-1; multiplique por 86.400 no xarray para converter direto para mm/dia.",
            researcher: "Compare a mediana do conjunto com extremos superiores (como Rx1day ou Rx5day) entre modelos com diferentes esquemas de convecção."
          }
        },
        drought: {
          chip: "Agricultura e Seca",
          title: "Agricultura e Seca no Solo",
          level: "Estudante / Aplicado",
          varKey: "mrso",
          varCode: "mrso_tavg-u-hxy-lnd",
          varSummary: "Conteúdo total de umidade do solo (máscara terrestre).",
          realmTag: "land (lnd)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m",
          desc: "Umidade do solo com máscara terrestre, combinada com chuva e temperatura para avaliar estresse hídrico.",
          keepInMind: {
            planner: "Cada modelo de superfície define a profundidade do solo de forma diferente; avalie variações percentuais relativas ao histórico em vez de valores absolutos em kg m-2.",
            student: "Repare no sufixo -lnd: o Passo 01 avisa se sua caixa cobrir apenas oceano, onde variáveis terrestres ficam vazias (NaN).",
            researcher: "Combine mrso com pr e tas_tavg para separar déficit de precipitação de aumento na demanda evaporativa."
          }
        },
        coast: {
          chip: "Costas e Oceanos",
          title: "Aquecimento Costeiro e Ondas de Calor Marinhas",
          level: "Planejamento e Impacto",
          varKey: "tos",
          varCode: "tos_tavg-u-hxy-sea",
          varSummary: "Temperatura da superfície do mar (máscara oceânica).",
          realmTag: "ocean (sea)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Temperatura da superfície do mar para ecossistemas costeiros, pesca e aquecimento oceânico regional.",
          keepInMind: {
            planner: "Ao usar altura do nível do mar (zos) para áreas costeiras, note que ela reflete dinâmica oceânica e expansão térmica; planejamento local também exige dados de geleiras, marés e subsidência.",
            student: "Modelos oceânicos costumam usar grades 2D curvilíneas em vez de lat/lon 1D. O script Python do Passo 03 já recorta isso automaticamente com ds.isel.",
            researcher: "Combine tos com zos_tavg-u-hxy-sea e verifique o mascaramento costeiro do grid_label em plataformas estreitas."
          }
        },
        polar: {
          chip: "Regiões Polares e Gelo",
          title: "Regiões Polares e Retração do Gelo Marinho",
          level: "Estudante / Aplicado",
          varKey: "siconc",
          varCode: "siconc_tavg-u-hxy-u",
          varSummary: "Percentual de área de gelo marinho (altas latitudes).",
          realmTag: "seaIce (u)",
          defaultExp: "scen7-h",
          pairText: "historical + scen7-vl / scen7-h",
          desc: "Concentração de gelo marinho (%) para avaliar o recuo sazonal no Ártico ou Antártica sob cenários baixos e altos.",
          keepInMind: {
            planner: "Selecione uma região oceânica de alta latitude (|lat| >= 58°, como o atalho Ártico no Passo 01); caixas em médias latitudes não possuem gelo marinho.",
            student: "Dados de gelo marinho usam grades oceânicas (frequentemente 2D curvilíneas), tratadas automaticamente pelo script Python do Passo 03.",
            researcher: "Compare médias mensais de mínimo em setembro e máximo em março entre scen7-vl e scen7-h."
          }
        },
        carbon: {
          chip: "Ciclo do Carbono",
          title: "Ciclo do Carbono e Fluxo de CO2 Oceânico",
          level: "Pesquisa Climática",
          varKey: "fgco2",
          varCode: "fgco2_tavg-u-hxy-sea",
          varSummary: "Fluxo descendente de massa de CO2 para o oceano.",
          realmTag: "ocnBgchem (sea)",
          defaultExp: "esm-hist",
          pairText: "esm-hist + scen7-h",
          desc: "Simulações guiadas por emissões em Modelos do Sistema Terrestre (ESM) com retroalimentação interativa de carbono.",
          keepInMind: {
            planner: "Experimentos guiados por emissões (esm-hist) são voltados a balanço de carbono e pesquisa do sistema terrestre, não a triagem climática municipal padrão.",
            student: "Garanta que sua caixa no Passo 01 inclua oceano; fgco2 tem máscara oceânica (-sea) e retorna NaN sobre continentes internos.",
            researcher: "Contraste esm-hist com historical (guiado por concentrações) para isolar a dispersão das retroalimentações do ciclo do carbono."
          }
        }
      },
      qsBaselineNote: "Baixe primeiro o experimento historical (1985–2014) como linha de base para medir mudanças futuras com consistência.",
      qsTopics: {
        heat: {
          title: "Calor Extremo e Dias Quentes",
          desc: "Picos diurnos de temperatura e frequência de estresse térmico.",
          window: "2070–2100",
          tip: "Compare anomalias frente a 1985–2014; células de ~100 km suavizam ilhas de calor."
        },
        flood: {
          title: "Chuva Intensa e Estação Chuvosa",
          desc: "Mudanças em acumulados sazonais e risco de temporais fortes.",
          window: "2070–2100",
          tip: "Sinal regional apenas; tempestades convectivas são suavizadas na grade global."
        },
        drought: {
          title: "Umidade do Solo e Estiagens",
          desc: "Balanço hídrico superficial em bacias agrícolas e hidrográficas.",
          window: "2030–2060",
          tip: "Avalie variação percentual relativa em vez de valores absolutos do solo."
        },
        coast: {
          title: "Aquecimento Oceânico Costeiro",
          desc: "Temperatura superficial do mar para pesca, corais e plataformas.",
          window: "2070–2100",
          tip: "Grades oceânicas 2D curvilíneas são recortadas via ds.isel no Passo 03."
        },
        polar: {
          title: "Gelo Marinho Ártico e Antártico",
          desc: "Recuo sazonal da cobertura de gelo em trajetórias baixas e altas.",
          window: "2050–2100",
          tip: "Requer uma área oceânica em alta latitude (|lat| >= 58°)."
        },
        carbon: {
          title: "Absorção Oceânica de Carbono (ESM)",
          desc: "Trocas ar-mar de CO2 em simulações guiadas por emissões.",
          window: "1985–2014",
          tip: "Máscara oceânica (-sea); garanta que sua caixa cubra mar aberto."
        }
      },
      qsBaselineOnlyNote: "Use 1985–2014 (ou 1980–2020) em historical para comparar o comportamento dos modelos com observações locais.",
      qsFutureLine: "Consulte {pair} no intervalo {window} para sua região selecionada.",
      qsEnsembleByRole: {
        planner: "Marque pelo menos 3 a 5 modelos distintos no Carrinho do Passo 02 para capturar a incerteza entre modelos em vez de depender de uma única simulação.",
        student: "Comece com 1 modelo para validar seu fluxo em Python e depois adicione 2 ou 3 modelos para calcular a média do conjunto.",
        researcher: "Mantenha grid_label em Qualquer no Passo 02, inspecione os source_ids e variantes disponíveis e regradeie para uma grade comum na análise."
      },
      controlHelp: {
        helpRealm: ["Domínio Climático (Realm)", "Filtra variáveis por componente físico: atmosfera (atmos), superfície terrestre (land), oceano (ocean), gelo marinho (seaIce) ou biogeoquímica oceânica (ocnBgchem)."],
        helpExperiment: ["Experimento CMIP7", "Escolha historical para referência passada (1850–2021), esm-hist para ciclo de carbono guiado por emissões, ou scen7-vl / scen7-m / scen7-h para cenários futuros muito baixo, médio e alto."],
        helpGrid: ["Rótulo de Grade CMIP7", "Código MIP-DRS7 que identifica a grade horizontal (ex.: g110 para atmosfera/terra, g126 para oceano). Deixe em Qualquer salvo se precisar de uma única grade."],
        helpBranded: ["Variável Padronizada CMIP7", "Código autodescritivo no formato raiz_estat-nivel-grade-mascara (ex.: tas_tmax-h2m-hxy-u = temp. máxima diária a 2 m global). Passe o mouse sobre qualquer código da tabela para decodificar."],
        helpAreaStatus: ["Diagnóstico de Status na Área", "Verifica se sua caixa do Passo 01 cruza terra, oceano ou regiões polares para avisar antes do download se uma variável mascarada (-sea ou -lnd) terá dados válidos."],
        helpGridCells: ["Estimativa de Células 1°×1°", "Número aproximado de células padrão de 1 grau (~110 km) dentro da sua caixa. Caixas muito pequenas podem conter apenas 1 ou 2 células de um modelo global."],
        helpDeltaT: ["Anomalia de Temperatura (ΔT)", "Variação projetada da temperatura do ar a 2 m (em °C) em relação à linha de base histórica 1985–2014 do próprio modelo, removendo vieses sistemáticos."],
        helpTimelapse: ["Controle Anual e Timelapse", "Cada ano (2025–2100) interpola médias móveis reais de 11 anos do CMIP7-AFT (a cada 5 anos), exibindo a tendência climática suave sem ruído anual de El Niño."],
        helpModelSpread: ["Faixa Entre Modelos (Incerteza)", "Mostra a amplitude do modelo mais ameno ao mais quente do CMIP7-AFT na sua caixa. Modelos distintos respondem de forma diferente às mesmas emissões."],
        helpModelsList: ["Modelos do Ensemble CMIP7-AFT", "Rodadas mensais reais já publicadas na ESGF-NG com histórico e ScenarioMIP pareados. Passe o mouse sobre qualquer modelo abaixo para ver sua instituição."]
      },
      techTerms: {
        historical: ["Referência Histórica CMIP7 (1850–2021)", "Simula o clima passado forçado por gases de efeito estufa, aerossóis, atividade solar e vulcões observados. Base essencial para calcular anomalias futuras."],
        "esm-hist": ["Simulação Histórica Guiada por Emissões", "Rodada histórica de Modelo do Sistema Terrestre guiada por emissões de CO2 (ciclo de carbono interativo) em vez de concentrações prescritas."],
        "scen7-vl": ["Cenário CMIP7 de Emissões Muito Baixas", "Trajetória do ScenarioMIP com descarbonização rápida e forte mitigação, alinhada a metas ambiciosas de clima."],
        "scen7-m": ["Cenário CMIP7 de Emissões Médias", "Trajetória intermediária do ScenarioMIP, amplamente usada como referência central de planejamento."],
        "scen7-h": ["Cenário CMIP7 de Emissões Altas", "Trajetória de altas emissões do ScenarioMIP, útil para testes de estresse e impactos de aquecimento elevado."],
        piControl: ["Simulação de Controle Pré-Industrial", "Rodada longa com forçantes fixas de 1850 usada para avaliar variabilidade interna natural e deriva do modelo."],
        amip: ["Simulação Atmosférica AMIP", "Experimento apenas atmosférico forçado por temperatura da superfície do mar e gelo marinho observados."],
        "1pctCO2": ["Aumento de 1% ao Ano de CO2", "Experimento idealizado com crescimento composto de 1%/ano de CO2 atmosférico para diagnosticar resposta climática transiente."],
        "abrupt-4xCO2": ["Aumento Abrupto de 4× CO2", "Experimento idealizado que quadruplica instantaneamente o CO2 atmosférico para estimar sensibilidade climática de equilíbrio."],
        grid_label: ["Identificador de Grade CMIP7", "Código MIP-DRS7 que especifica o tipo/resolução horizontal da grade (como g110 ou g126). Mantenha em Qualquer salvo comparação estrita."],
        g110: ["Grade Padrão de Atmosfera / Terra", "Rótulo horizontal MIP-DRS7 mais comum para variáveis atmosféricas e terrestres no CMIP7."],
        g126: ["Grade Padrão de Oceano / Gelo Marinho", "Rótulo horizontal MIP-DRS7 padrão para variáveis oceânicas e de gelo marinho no CMIP7."],
        g108: ["Grade Vetorial Atmosférica", "Rótulo MIP-DRS7 usado em componentes de vento atmosférico (como uas)."],
        g124: ["Grade Vetorial Oceânica", "Rótulo MIP-DRS7 usado para pontos de corrente ou velocidade oceânica."],
        g216: ["Grade CMIP7 Alternativa", "Definição horizontal MIP-DRS7 publicada por centros de modelagem específicos."],
        source_id: ["Identificador do Modelo Climático", "Nome oficial CMIP7 do modelo participante (por exemplo UKESM1-3-LL, CanESM6-0-MR ou CNRM-ESM2-1e)."],
        variant_label: ["Rótulo do Membro do Ensemble (RIPF)", "Identifica uma rodada específica via r (realização), i (inicialização), p (física) e f (forçante), como r1i1p1f1."],
        _glb_: ["Marcador de Domínio Global", "Trecho no nome do arquivo indicando que os servidores ESGF hospedam arquivos do globo inteiro antes do recorte local."],
        "intake-esgf": ["Cliente Python de Catálogo ESGF", "Biblioteca Python oficial que consulta catálogos STAC da ESGF-NG e abre dados CMIP7 diretamente no xarray."],
        intake_esgf: ["Módulo Python do Catálogo ESGF", "Módulo importado no Passo 03 para consultar a ESGF-NG e carregar dados CMIP7 no xarray."],
        xarray: ["Biblioteca Python de Matrizes N-D", "Biblioteca padrão em Python para manipular dados climáticos multidimensionais (tempo, lat, lon) em NetCDF4 ou Zarr."],
        "ds.isel": ["Recorte por Índices (xarray)", "Seleciona fatias por índices inteiros da grade (i, j) em vez de coordenadas. Usado automaticamente em grades oceânicas 2D curvilíneas."],
        "ds.sel": ["Recorte por Coordenadas (xarray)", "Seleciona dados diretamente por valores de latitude, longitude e datas em grades retilíneas 1D."],
        assign_coords: ["Normalização de Longitudes", "Converte longitudes de 0°..360°E para -180°..180°E para que áreas cruzando o Meridiano de Greenwich sejam recortadas sem falhas."],
        to_netcdf: ["Salvar Arquivo NetCDF4 Local", "Grava o conjunto regional recortado do xarray em um arquivo .nc pronto no seu disco."],
        to_dataset_dict: ["Abrir Datasets Selecionados", "Baixa ou carrega as entradas selecionadas do catálogo em um dicionário Python de Datasets xarray."],
        "cdo sellonlatbox": ["Recorte Regional via CDO", "Comando do Climate Data Operators que recorta um arquivo .nc global para lonMin,lonMax,latMin,latMax direto no terminal."],
        sellonlatbox: ["Operador de Recorte do CDO", "Sintaxe sellonlatbox,lonMin,lonMax,latMin,latMax usada para recortar arquivos NetCDF globais localmente."],
        esgpull: ["Baixador CLI Oficial da ESGF", "Utilitário de terminal (v0.10.0+) para baixar grandes conjuntos multimodelos em estações Linux e clusters HPC."],
        wget: ["Utilitário de Download HTTP", "Ferramenta de linha de comando usada no download_cmip7.sh (a opção -c retoma downloads grandes interrompidos)."],
        "360_day": ["Calendário de 360 Dias", "Alguns modelos (ex.: UKESM) usam 12 meses fixos de 30 dias; o Passo 03 ajusta datas como 31/12 para 30/12 automaticamente."],
        noleap: ["Calendário de 365 Dias (Sem Bissextos)", "Calendário de modelo sem 29 de fevereiro; o Passo 03 ajusta datas finais com segurança antes do recorte temporal."],
        NaN: ["Célula Vazia / Mascarada", "Not a Number: aparece quando uma variável apenas terrestre é lida sobre oceano, ou uma oceânica sobre continente."],
        ".nc": ["Arquivo Climático NetCDF", "Formato científico binário padrão que armazena variáveis climáticas em grade com unidades, coordenadas e metadados."],
        Globus: ["Transferência Científica de Alta Velocidade", "Serviço de transferência em massa disponível no ESGF MetaGrid para mover terabytes até clusters HPC."],
        MetaGrid: ["Portal Web ESGF MetaGrid", "Portal oficial da ESGF-NG para busca e transferências Globus com autenticação via SSO institucional ou GitHub."],
        atmos: ["Domínio Atmosfera", "Variáveis atmosféricas (temperatura, chuva, pressão, vento, radiação) disponíveis sobre terra e oceano."],
        ocean: ["Domínio Oceano", "Variáveis marinhas (TSM, nível do mar, salinidade) válidas apenas em células oceânicas (-sea)."],
        land: ["Domínio Superfície Terrestre", "Variáveis continentais (umidade do solo, índice de área foliar) válidas apenas sobre terra (-lnd)."],
        seaIce: ["Domínio Gelo Marinho", "Variáveis criosféricas polares (como fração de gelo marinho) relevantes principalmente em altas latitudes (|lat| >= 58°)."],
        ocnBgchem: ["Domínio Biogeoquímica Oceânica", "Fluxos marinhos de carbono e biogeoquímica (como absorção oceânica de CO2) válidos em células oceânicas (-sea)."],
        mon: ["Frequência Mensal", "Um passo de tempo por mês (arquivos menores, ideal para ciclos sazonais e tendências de longo prazo)."],
        day: ["Frequência Diária", "Um passo de tempo por dia (arquivos maiores, necessário para ondas de calor, chuvas intensas e índices de extremos)."],
        tas_tmax: ["Temp. Máxima Diária a 2 m (Raiz+Estat.)", "Prefixo CMIP7 para temperatura máxima diária do ar a 2 m (código completo: tas_tmax-h2m-hxy-u)."],
        tas_tmin: ["Temp. Mínima Diária a 2 m (Raiz+Estat.)", "Prefixo CMIP7 para temperatura mínima diária do ar a 2 m (código completo: tas_tmin-h2m-hxy-u)."],
        tas_tavg: ["Temp. Média do Ar a 2 m (Raiz+Estat.)", "Prefixo CMIP7 para média temporal da temperatura do ar a 2 m (código completo: tas_tavg-h2m-hxy-u)."],
        mrso: ["Umidade Total do Solo (ID da Variável)", "Variável terrestre (-lnd) de conteúdo total de umidade do solo (código completo: mrso_tavg-u-hxy-lnd)."],
        zos: ["Altura do Nível do Mar (ID da Variável)", "Variável oceânica (-sea) de altura dinâmica da superfície do mar acima do geoide (zos_tavg-u-hxy-sea)."],
        tos: ["Temperatura da Superfície do Mar (ID)", "Variável oceânica (-sea) de temperatura da superfície do mar (código completo: tos_tavg-u-hxy-sea)."],
        siconc: ["Percentual de Gelo Marinho (ID)", "Concentração de gelo marinho em % para altas latitudes (código completo: siconc_tavg-u-hxy-u)."],
        fgco2: ["Fluxo Oceânico de CO2 (ID da Variável)", "Fluxo descendente de massa de CO2 para o oceano com máscara -sea (fgco2_tavg-u-hxy-sea)."],
        "Natural Earth": ["Projeção Natural Earth", "Projeção mundial pseudocilíndrica equilibrada para reduzir distorções de forma e área dos continentes."],
        Equirectangular: ["Projeção Equiretangular (Plate Carrée)", "Grade retilínea simples de latitude e longitude onde caixas geográficas formam retângulos perfeitos na tela."],
        "ACCESS-ESM1-6": ["ACCESS-ESM1-6 (CSIRO · Austrália)", "Simulador Climático e do Sistema Terrestre Australiano v1.6 desenvolvido pelo CSIRO e Consórcio ACCESS."],
        "CanESM6-0-MR": ["CanESM6-0-MR (CCCma · Canadá)", "Modelo do Sistema Terrestre Canadense v6.0 (resolução média) desenvolvido pela Environment and Climate Change Canada."],
        "UKCM2-0-LL": ["UKCM2-0-LL (UKNCSP · Reino Unido)", "Modelo Climático do Reino Unido v2.0 desenvolvido pelo Met Office e NERC."],
        "UKESM1-3-LL": ["UKESM1-3-LL (UKNCSP · Reino Unido)", "Modelo do Sistema Terrestre do Reino Unido v1.3 acoplando clima físico, biogeoquímica, aerossóis e carbono terrestre."]
      },
      decoder: {
        roots: {
          tas: "Temperatura do ar",
          pr: "Precipitação",
          psl: "Pressão ao nível do mar",
          uas: "Vento zonal",
          rsds: "Radiação solar em superfície",
          tos: "Temperatura da superfície do mar",
          zos: "Altura do nível do mar",
          sos: "Salinidade superficial do mar",
          mrso: "Umidade do solo",
          lai: "Índice de área foliar",
          siconc: "Concentração de gelo marinho",
          fgco2: "Fluxo oceânico de CO2"
        },
        stats: {
          tavg: "Média",
          tmax: "Máx. diária",
          tmin: "Mín. diária",
          tsum: "Soma",
          tpt: "Instantâneo"
        },
        levels: {
          h2m: "2 m de altura",
          h10m: "10 m de altura",
          u: "Superfície"
        },
        grids: {
          hxy: "Grade 2D"
        },
        masks: {
          u: "Global",
          sea: "Somente oceano",
          lnd: "Somente terra"
        },
        brandedTitle: "{root} · {stat}",
        brandedFmt: "{level} · {grid} · {mask}",
        variantTitle: "Membro do ensemble {code}",
        variantFmt: "Rodada #{r} · Inic. #{i} · Física #{p} · Forçante #{f}"
      }
    },

    es: {
      htmlLang: "es",
      pageTitle: "CMIP7 Area Explorer · Portal ESGF-NG",
      subtitle: "Explora, filtra y descarga datos de proyecciones climáticas de última generación.",
      navExplorer: "Explorador de Áreas",
      navGuides: "Guías",
      switchToDark: "Cambiar a Modo Oscuro",
      switchToLight: "Cambiar a Modo Claro",
      step01Title: "Seleccionar Área Geográfica",
      projNE: "Natural Earth",
      projEq: "Equirrectangular",
      toolDraw: "Dibujar Caja",
      toolPan: "Desplazar",
      btnGlobal: "Global",
      btnGlobalTitle: "Seleccionar todo el globo (-90..90, -180..180)",
      zoomIn: "Acercar",
      zoomOut: "Alejar",
      zoomReset: "Restablecer zoom y vista",
      layersTitle: "Capas del mapa (Atlas y Satélite)",
      mapType: "Tipo de Mapa",
      layerAtlas: "Atlas",
      layerSatellite: "Satélite",
      mapDetails: "Detalles del Mapa",
      bordersLabels: "Fronteras y Etiquetas",
      latLonGrid: "Cuadrícula Lat/Lon",
      attribAtlas: "Natural Earth 1:50m (Dominio Público)",
      attribSatellite: "Imágenes: Copernicus Sentinel-2 Cloudless (EOX) · CC-BY-4.0",
      hudDefault: "Lat: — , Lon: —",
      hudOcean: "Océano",
      hudDoubleClick: "doble clic para seleccionar",
      regionsLabel: "Regiones:",
      presetSouthAmerica: "América del Sur",
      presetAmazon: "Cuenca Amazónica",
      presetNorthAmerica: "América del Norte",
      presetEurope: "Europa",
      presetMediterranean: "Mediterráneo",
      presetAfrica: "África",
      presetEastAsia: "Asia Oriental",
      presetAustraliaNZ: "Australia y NZ",
      presetNino34: "Niño 3.4",
      presetNorthAtlantic: "Atlántico Norte",
      presetArctic: "Ártico",
      boundsHeading: "Límites y Diagnóstico del Área",
      latMin: "Latitud (Mín.)",
      latMax: "Latitud (Máx.)",
      lonMin: "Longitud (Mín.)",
      lonMax: "Longitud (Máx.)",
      latInputTitle: "Acepta -90..90 o N/S (ej.: 90 S, 23,5°N)",
      lonInputTitle: "Acepta -180..180, E/W/O (ej.: 45 O, 45 W) o 0..360",
      coordFormatHint: "Acepta -90, 90 S, 45 W/O o 0–360",
      countrySearchPlaceholder: "Ir a un país (ej.: Brasil, España, Japón)...",
      noCountryMatch: "No se encontró ningún país",
      eligibilityHeading: "Resumen de Elegibilidad Regional",
      areaStatLabel: "Área",
      gridCellsLabel: "Celdas de Grilla 1°×1°",
      gridCellsTooltip: "Recuento de referencia a resolución de 1°×1°; las grillas nativas de los modelos CMIP7 varían según el modelo",
      surfaceSplitTooltip: "Estimación obtenida a partir de una cuadrícula de muestreo 21×21 sobre la caja seleccionada",
      primaryLandmassTooltip: "Límites de la masa continental principal (excluye cruce del antimeridiano o territorios ultramarinos distantes)",
      surfacePrefix: "Superficie:",
      surfaceMixedShort: "Mixta",
      surfaceLand: "Solo Tierra",
      surfaceOcean: "Solo Océano",
      landWord: "Tierra",
      oceanWord: "Océano",
      intersectingLabel: "Territorios incluidos: ",
      openOcean: "Océano Abierto (aguas internacionales)",
      moreCount: "+{n} más",
      twoPathTitle: "Dos formas de obtener esta área ({pct}% del globo):",
      twoPathTitleDefault: "Dos formas de obtener esta área:",
      pathATitle: 'A. Recorte regional listo <span class="rec-tag">Recomendado</span>',
      pathADesc: 'Exporta y ejecuta el script Python del Paso 03 en tu equipo para descargar un archivo <span class="mono">.nc</span> recortado para tu región.',
      pathBTitle: "B. Archivos NetCDF globales / wget",
      pathBDesc: 'Los servidores oficiales de ESGF alojan archivos globales (<span class="mono">_glb_</span>). Descárgalos directamente o mediante <span class="mono">wget</span> y recórtalos localmente con <span class="mono">cdo sellonlatbox</span>.',
      step02Title: "Seleccionar Variable y Buscar Datos",
      step02Desc: "Elige una variable climática y un escenario para encontrar conjuntos de datos disponibles.",
      domainAll: "Todos los Dominios",
      domainAtmos: "Atmósfera (atmos)",
      domainOcean: "Océano (ocean)",
      domainLand: "Superficie Terrestre (land)",
      domainSeaIce: "Hielo Marino (seaIce)",
      domainOcnBgchem: "Biogeoquímica Oceánica (ocnBgchem)",
      expHistorical: "historical (1850–2021)",
      expEsmHist: "esm-hist (Basado en emisiones)",
      expScenVl: "scen7-vl (ScenarioMIP Muy Bajo)",
      expScenM: "scen7-m (ScenarioMIP Medio)",
      expScenH: "scen7-h (ScenarioMIP Alto)",
      expAmip: "amip (Solo atmósfera)",
      expPiControl: "piControl (Preindustrial)",
      exp1pct: "1pctCO2 (Idealizado)",
      expAbrupt: "abrupt-4xCO2 (Idealizado)",
      gridAny: "Cualquier grid_label CMIP7",
      gridG110: "g110 (Estándar Atmósfera/Tierra)",
      gridG126: "g126 (Estándar Océano)",
      gridG108: "g108 (Vector/viento atmosférico)",
      gridG124: "g124 (Vector oceánico)",
      startDateTitle: "Fecha inicial (AAAA-MM-DD)",
      endDateTitle: "Fecha final (AAAA-MM-DD)",
      thVarId: "Var ID",
      thBranded: "Nombre CMIP7 (Branded)",
      thDesc: "Descripción",
      thRealm: "Dominio (Máscara)",
      thFreq: "Frec.",
      thCmip6: "Legado CMIP6",
      thAreaStatus: "Estado en el Área",
      varDescs: {
        tas: "Temperatura del Aire Cerca de la Superficie (media 2m)",
        tasmax: "Temperatura Máxima Diaria del Aire (2m)",
        tasmin: "Temperatura Mínima Diaria del Aire (2m)",
        pr: "Flujo de Precipitación",
        psl: "Presión al Nivel del Mar",
        uas: "Viento Zonal Cerca de la Superficie (10m)",
        rsds: "Radiación de Onda Corta Descendente en Superficie",
        tos: "Temperatura Superficial del Mar",
        zos: "Altura de la Superficie del Mar Sobre el Geoide",
        sos: "Salinidad Superficial del Mar",
        mrso: "Contenido Total de Humedad del Suelo",
        lai: "Índice de Área Foliar",
        siconc: "Porcentaje de Área de Hielo Marino",
        fgco2: "Flujo Descendente de Masa de CO2 en Superficie"
      },
      eligPolarOk: "Disponible (mar polar)",
      eligPolarNo: "Poco/sin hielo marino",
      eligLandOk: "Disponible (tierra)",
      eligLandNo: "Sin tierra en la caja",
      eligOceanOk: "Disponible (océano)",
      eligOceanNo: "Sin océano en la caja",
      eligOk: "Disponible",
      btnScanEsgf: "Consultar Datasets ESGF-NG",
      page50: "50 por página",
      page100: "100 por página",
      page200: "200 por página",
      pageAll: "Cargar todos",
      autoQueryLabel: "Consultar automáticamente al cambiar filtros",
      statusReady: 'Listo para consultar <span class="mono">discovery.east.esgf.io/search</span>',
      statusQuerying: '<span class="muted">Consultando STAC ESGF-NG para <span class="mono">{branded}</span> ({exp})...</span>',
      statusZero: '<span class="warn-text">0 datasets encontrados</span> para <span class="mono">{branded}</span> en <span class="mono">{exp}</span> (prueba <span class="mono">scen7-vl</span>, <span class="mono">scen7-h</span>, <span class="mono">historical</span> o <span class="mono">esm-hist</span>).',
      statusMatched: '<span class="ok-text">{total} datasets encontrados</span> vía <span class="mono">{host}</span> (mostrando {shown}).',
      statusLoadingMore: '<span class="muted">Cargando {loaded} / {total} datasets...</span>',
      statusLoadErr: '<span class="warn-text">Error al cargar la siguiente página ({msg}).</span>',
      statusStoppedErr: '<span class="warn-text">Carga detenida ({msg}). Mostrando {shown}.</span>',
      statusFetchUnavail: '<span class="warn-text">Consulta directa no disponible en el navegador ({msg}).</span> Usa <span class="mono">scripts/cmip7_check_area.py</span> en tu terminal.',
      allLoaded: "Todos cargados ({n})",
      allFreqs: "Todas las frecs.",
      searchPlaceholder: "Filtrar modelo, variante, grilla...",
      thModel: "Modelo (source_id)",
      thExpVar: "Experimento / Variante",
      thBrandedVar: "Variable Estandarizada",
      thFreqGrid: "Frec. · Grilla",
      thTimeSpan: "Período",
      thSize: "Tamaño",
      thFiles: "Archivos",
      noMatchFilter: "Ningún dataset cargado coincide con el filtro actual.",
      btnHide: "Ocultar",
      btnFiles: "Archivos",
      drawerNote: '<strong style="color:var(--fg);">Los servidores oficiales de ESGF solo almacenan archivos globales (<span class="mono">_glb_</span>).</strong> Para obtener únicamente tu área (<span class="mono">{latMin}°..{latMax}°N, {lonMin}°..{lonMax}°E</span>), exporta y ejecuta el script Python del Paso 03 en tu equipo, o recorta los archivos tras descargarlos.',
      fullGlobePill: "Globo Completo",
      downloadGlobalNc: "Descargar .nc Global ↗",
      cropAfterDownload: "Recortar tras descargar:",
      btnCopyCdo: "Copiar CDO",
      noHttpAssets: "No se listan archivos HTTP.",
      paginationSummary: "Cargados {loaded} de {total} datasets coincidentes",
      loadingText: "Cargando...",
      btnLoadNext: "Cargar Siguientes {n}",
      btnLoadAllRem: "Cargar Todos los Restantes ({n})",
      cartLabel: "Carrito de Descarga:",
      cartSummary: "{n} dataset(s) · {files} archivo(s) NetCDF global(es) · {size}",
      cartSummaryZero: "0 datasets seleccionados",
      btnCartPy: "Recorte Python (.py) · Solo Área ★",
      btnCartWget: "wget (.sh) · Archivos Globales",
      btnClearCart: "Vaciar Carrito",
      step03Title: "Exportar Script de Descarga y Recorte Regional",
      selectionLabel: "Selección:",
      codeTabPython: "Recorte Python ★",
      codeTabStac: "STAC API (cURL)",
      codeTabCli: "ESGpull / CDO CLI",
      codeOtherMethods: "Otros métodos",
      codeOptPyTitle: "Recorte Python ★ (Recomendado)",
      codeOptPyDesc: "Descarga y recorta solo tu región en un archivo .nc local. Ideal para la mayoría de investigadores y estudiantes.",
      codeOptStacTitle: "STAC API (cURL)",
      codeOptStacDesc: "Obtiene metadatos JSON sin procesar y URLs del catálogo. Ideal para desarrolladores y pipelines shell/jq.",
      codeOptCliTitle: "ESGpull / CDO CLI",
      codeOptCliDesc: "Comandos de terminal para descarga masiva y recorte con CDO. Ideal para clústeres Linux/HPC y múltiples modelos.",
      btnDownloadPy: "Descargar .py",
      btnDownloadSh: "Descargar .sh",
      btnCopy: "Copiar",
      btnCopied: "¡Copiado!",
      visualGuidePdf: "docs/CMIP7_Area_Explorer_Visual_Guide_ES.pdf",
      visualGuideTitle: "Guía Visual del Usuario",
      visualGuideDesc: "Manual ilustrado en PDF sobre selección de áreas, variables CMIP7, consultas STAC en ESGF-NG y scripts de recorte local.",
      visualGuideCta: "Abrir Guía Visual ↗",
      guide01Title: "Cómo Funciona el Acceso a Datos CMIP7",
      guide01Body: `
        <li><strong style="color:var(--fg);">Búsqueda moderna en catálogo STAC:</strong> CMIP7 reemplaza los nodos heredados de ESGF por APIs STAC preparadas para la nube (<span class="mono">discovery.east.esgf.io</span>, <span class="mono">api.stac.esgf.ceda.ac.uk</span>).</li>
        <li><strong style="color:var(--fg);">Inicio de sesión institucional / GitHub (sin OpenID):</strong> Cuando sea necesario en MetaGrid (<span class="mono">metagrid.esgf-west.org</span>), autentícate mediante SSO institucional o GitHub.</li>
        <li><strong style="color:var(--fg);">Archivos globales + recorte local en Python:</strong> Los servidores oficiales de ESGF alojan archivos <span class="mono">.nc</span> globales bajo licencia <strong>CC-BY-4.0</strong>. Esta herramienta genera un script <span class="mono">intake-esgf</span> + <span class="mono">xarray</span> que recorta tu caja exacta y guarda un archivo NetCDF4 regional.</li>`,
      guide02Title: "Sintaxis de Variables Estandarizadas CMIP7",
      guide02Intro: 'En lugar de los prefijos de tabla de CMIP6 como <span class="mono">day.tasmax</span>, CMIP7 coloca primero la variable física raíz seguida de sufijos estructurados:',
      guide02Body: `
        <li><span class="mono" style="color:var(--fg);">tas</span>: variable raíz (temperatura del aire; <span class="mono">pr</span> = precipitación, <span class="mono">tos</span> = temperatura superficial del mar)</li>
        <li><span class="mono" style="color:var(--fg);">tmax / tavg</span>: estadística temporal (máxima diaria vs. promedio temporal)</li>
        <li><span class="mono" style="color:var(--fg);">h2m</span>: coordenada vertical (altura de 2 m; <span class="mono">u</span> = superficie/sin nivel)</li>
        <li><span class="mono" style="color:var(--fg);">u / sea / lnd</span>: máscara de área horizontal (global sin máscara, solo océano o solo tierra)</li>`,
      guide03Title: "Grillas y Experimentos Estandarizados",
      guide03Body: `
        <li><strong style="color:var(--fg);">Etiquetas de grilla (<span class="mono">grid_label</span>):</strong> Códigos como <span class="mono">g110</span> (atmósfera/tierra) o <span class="mono">g126</span> (océano) identifican definiciones de grilla MIP-DRS7. Déjalo en <strong>Cualquier</strong> salvo que compares una grilla específica.</li>
        <li><strong style="color:var(--fg);">Experimentos principales y ScenarioMIP:</strong> Incluye <span class="mono">historical</span>, <span class="mono">esm-hist</span> (impulsado por emisiones), <span class="mono">piControl</span>, <span class="mono">amip</span>, simulaciones idealizadas de CO₂ y proyecciones <span class="mono">scen7-vl</span> / <span class="mono">scen7-m</span> / <span class="mono">scen7-h</span>.</li>`,
      guide04Title: "Cómo Elegir un Flujo de Descarga",
      guide04Body: `
        <li><strong style="color:var(--fg);">Solo recorte regional:</strong> Haz clic en <strong style="color:var(--fg);">Descargar .py</strong> (o <strong style="color:var(--fg);">Copiar</strong>) en <strong style="color:var(--fg);">Recorte Python ★</strong> en el Paso 03 y ejecútalo localmente en Python para guardar un archivo <span class="mono">.nc</span> recortado.</li>
        <li><strong style="color:var(--fg);">Archivos NetCDF globales directos:</strong> Usa <strong style="color:var(--fg);">Descargar .nc Global ↗</strong> o <strong style="color:var(--fg);">wget (.sh)</strong> y luego recorta localmente con <span class="mono">cdo sellonlatbox,...</span>.</li>
        <li><strong style="color:var(--fg);">Flujos avanzados / HPC:</strong> Abre <strong style="color:var(--fg);">Otros métodos ▾</strong> en el Paso 03 para consultas <span class="mono">STAC API (cURL)</span>, CLI <span class="mono">ESGpull</span> (<span class="mono">v0.10.0+</span>) o <strong>Globus</strong> mediante <a href="https://metagrid.esgf-west.org/" target="_blank" rel="noopener noreferrer">ESGF MetaGrid</a>.</li>`,
      glossaryTitle: "Glosario",
      thAcronym: "Sigla",
      thMeaning: "Significado",
      thExplanation: "Explicación",
      glossary: [
        ["AMIP", "Proyecto de Intercomparación de Modelos Atmosféricos", "Experimento climático estandarizado con modelos solo atmosféricos forzados por temperatura superficial del mar y hielo marino observados."],
        ["API", "Interfaz de Programación de Aplicaciones", "Interfaz de software estructurada que permite a scripts y aplicaciones web consultar catálogos ESGF-NG en tiempo real."],
        ["CC-BY-4.0", "Creative Commons Atribución 4.0 Internacional", "Licencia abierta bajo la cual se publican los datos de los modelos CMIP7, requiriendo atribución a los grupos de modelado."],
        ["CDO", "Climate Data Operators", 'Herramienta de línea de comandos para manipular archivos climáticos en grilla, usada con <span class="mono">sellonlatbox</span> para recortar archivos NetCDF globales localmente.'],
        ["CLI", "Interfaz de Línea de Comandos", 'Interfaz de terminal basada en texto usada para ejecutar herramientas como <span class="mono">esgpull</span>, <span class="mono">cdo</span> y scripts independientes de Python.'],
        ["CMIP7", "Proyecto de Intercomparación de Modelos Acoplados — Fase 7", "Séptima fase del programa global del WCRP que coordina experimentos estandarizados de modelos climáticos y publicación de datos."],
        ["CMIP7-AFT", "CMIP7 Assessment Fast Track", "Simulaciones prioritarias de CMIP7 publicadas antes del archivo completo para respaldar las próximas evaluaciones climáticas internacionales."],
        ["CMIP-IPO", "Oficina Internacional de Proyectos del CMIP", "Oficina de coordinación internacional que apoya la gobernanza, los estándares técnicos y la difusión de la comunidad CMIP."],
        ["CMOR", "Climate Model Output Rewriter", "Biblioteca de software y convención de formato tradicionalmente empleada para estructurar variables y metadatos de modelos climáticos."],
        ["CORS", "Intercambio de Recursos de Origen Cruzado", "Mecanismo de seguridad del navegador habilitado por los endpoints STAC de ESGF-NG para que esta página consulte datos directamente."],
        ["cURL", "Client URL", "Utilidad de línea de comandos para transferir datos por HTTP/HTTPS, utilizada en el Paso 03 para enviar búsquedas al catálogo STAC."],
        ["ENSO", "El Niño–Oscilación del Sur", "Principal oscilación acoplada océano–atmósfera del Pacífico tropical, monitoreada en regiones como la caja Niño 3.4."],
        ["EOX", "EOX IT Services", "Proveedor de servicios geoespaciales que aloja el mosaico abierto de imágenes satelitales Copernicus Sentinel-2 Cloudless usado en el visor."],
        ["ESA", "Agencia Espacial Europea", "Organización espacial europea que opera los satélites Copernicus Sentinel-2 que capturan las imágenes de la capa Satélite."],
        ["ESGF", "Earth System Grid Federation", "Infraestructura federada global que almacena y distribuye las simulaciones climáticas de CMIP en todo el mundo."],
        ["ESGF-NG", "Earth System Grid Federation — Nueva Generación", "Arquitectura modernizada de ESGF basada en APIs de búsqueda STAC preparadas para la nube e inicio de sesión único federado."],
        ["ESM", "Modelo del Sistema Terrestre", 'Modelo climático integral usado en simulaciones como <span class="mono">esm-hist</span>, acoplando interactivamente la física con el ciclo del carbono.'],
        ["HPC", "Computación de Alto Rendimiento", "Clústeres de supercomputación y estaciones institucionales utilizados para descargar y procesar ensambles NetCDF multimodelo."],
        ["IAG/USP", "Instituto de Astronomía, Geofísica y Ciencias Atmosféricas / Universidad de São Paulo", "Instituto académico y universidad en Brasil donde se creó CMIP7 Area Explorer."],
        ["JSON", "JavaScript Object Notation", "Formato de texto ligero usado por las APIs STAC para devolver metadatos de datasets, extensiones espaciales y URLs de archivos."],
        ["MIP-DRS7", "Sintaxis de Referencia de Datos MIP para CMIP7", "Estándar oficial de metadados y nomenclatura de CMIP7 que define variables estandarizadas, etiquetas de grilla, dominios y directorios."],
        ["MIT", "Licencia MIT (Massachusetts Institute of Technology)", "Licencia permisiva de software libre que rige la aplicación web CMIP7 Area Explorer y su script complementario."],
        ["NetCDF4", "Network Common Data Form (Versión 4)", "Formato binario científico basado en HDF5 utilizado en CMIP para almacenar variables climáticas multidimensionales en grilla."],
        ["OpenID", "Open Identity (Autenticación Heredada de ESGF)", "Antiguo sistema federado de inicio de sesión de los portales ESGF heredados, sustituido por SSO institucional y GitHub en ESGF-NG."],
        ["ScenarioMIP", "Proyecto de Intercomparación de Modelos de Escenarios", 'Actividad de CMIP que define experimentos futuros de emisiones y proyecciones socioeconómicas como <span class="mono">scen7-vl</span>, <span class="mono">scen7-m</span> y <span class="mono">scen7-h</span>.'],
        ["SSO", "Inicio de Sesión Único (Single Sign-On)", "Autenticación moderna institucional o mediante GitHub usada en ESGF MetaGrid al transferir grandes ensambles vía Globus."],
        ["STAC", "Catálogo de Activos Espacio-Temporales", "Especificación abierta de catálogo geoespacial que permite filtrar rápidamente datasets climáticos por área, período y propiedades del modelo."],
        ["WCRP", "Programa Mundial de Investigaciones Climáticas", "Organismo científico internacional que coordina CMIP y la investigación global sobre variabilidad y proyecciones climáticas."],
        ["WGS84", "Sistema Geodésico Mundial 1984", "Sistema estándar de referencia geográfica en latitud/longitud empleado para cajas delimitadoras y capas satelitales."],
        ["Zarr", "Formato de Matrices en Bloques Zarr", 'Formato optimizado para la nube compatible junto con NetCDF en <span class="mono">xarray</span> e <span class="mono">intake-esgf</span>.']
      ],
      faqTitle: "Preguntas Frecuentes",
      btnExpandAll: "Expandir Todo",
      btnCollapseAll: "Contraer Todo",
      faqs: [
        [
          "01",
          "¿Cómo selecciono un país, región o área personalizada en el mapa?",
          'Puedes delimitar un área de cuatro formas: arrastra una caja en el mapa, haz <strong>doble clic en cualquier país</strong> en Explorador de Áreas (o un solo clic en <strong>Vista de Calentamiento</strong>), escribe un país en <strong>Ir a un país</strong> o ingresa límites exactos en <span class="mono">±180°</span>, <span class="mono">N/S/E/W</span> (ej.: <span class="mono">90 S</span>, <span class="mono">45 O</span>) o <span class="mono">0–360°</span>.'
        ],
        [
          "02",
          "No sé qué variable o escenario CMIP7 descargar. ¿Por dónde debería empezar?",
          'Abre la pestaña <strong>Inicio Rápido</strong> y responde tres preguntas rápidas (tema climático, experiencia y ventana temporal) o elige una tarjeta en <strong>Explorar por Tema</strong>. Al pulsar <strong>Cargar en Explorador</strong> se precargan variable, experimento y fechas en el Paso 02 manteniendo tu caja en el mapa.'
        ],
        [
          "03",
          "¿Cómo funciona la Vista de Calentamiento y son datos reales de CMIP7?",
          'Sí. <strong>Vista de Calentamiento</strong> muestra cambios reales de temperatura del aire multimodelo (<span class="mono">tas_tavg-h2m-hxy-u</span> respecto a <span class="mono">1985–2014</span>) calculados a partir de corridas CMIP7-AFT en vivo en ESGF-NG. Puedes cambiar entre <span class="mono">2030–2050</span> y <span class="mono">2070–2100</span>, deslizar o reproducir el timelapse <span class="mono">2025–2100</span>, cambiar al <strong>Globo 3D</strong>, hacer zoom y pulsar <strong>Descargar datos CMIP7 de esta región</strong>.'
        ],
        [
          "04",
          "¿Cómo descargo un archivo NetCDF recortado únicamente a mi región seleccionada?",
          'Los servidores oficiales de ESGF-NG solo alojan archivos globales (<span class="mono">_glb_</span>) en NetCDF4. Para guardar solo tu área, haz clic en <strong>Descargar .py</strong> en <strong>Recorte Python ★</strong> en el Paso 03 y ejecútalo localmente (<span class="mono">intake-esgf</span> + <span class="mono">xarray</span>). El script maneja automáticamente longitudes <span class="mono">0..360</span>, grillas oceánicas curvilíneas 2D (<span class="mono">ds.isel</span>) y calendarios <span class="mono">360_day</span>.'
        ],
        [
          "05",
          '¿Qué significan siglas y códigos como <span class="mono">tas_tmax-h2m-hxy-u</span>, <span class="mono">scen7-m</span> o <span class="mono">ds.isel</span>?',
          'Pasa el cursor o toca cualquier sigla subrayada, código de variable CMIP7, escenario ScenarioMIP, nombre de modelo o comando Python/CDO en cualquier parte del sitio (incluidas las tablas y la caja de código del Paso 03) para ver una explicación al instante, o busca los 30 términos en el <strong>Glosario</strong> de abajo.'
        ],
        [
          "06",
          '¿Por qué una búsqueda devolvió 0 datasets o mostró un aviso como <span class="mono">⚠ Sin océano en la caja</span>?',
          'Los avisos de área advierten antes de descargar cuando una variable con máscara (<span class="mono">-sea</span> o <span class="mono">-lnd</span>) devolvería celdas vacías (<span class="mono">NaN</span>) en tu caja. Si una consulta en vivo a ESGF-NG devuelve cero resultados, deja <span class="mono">grid_label</span> en <strong>Cualquier</strong> y prueba experimentos centrales (<span class="mono">historical</span>, <span class="mono">scen7-vl</span>, <span class="mono">scen7-h</span>), ya que CMIP7-AFT sigue publicándose progresivamente.'
        ],
        [
          "07",
          "¿Necesito una cuenta, OpenID o clave API para usar este portal o descargar archivos?",
          'No se requiere cuenta ni clave API para explorar, ver vistas previas o descargar archivos NetCDF públicos por HTTPS. El antiguo ESGF OpenID fue retirado; solo necesitas SSO institucional o GitHub si utilizas transferencias masivas por Globus en <a href="https://metagrid.esgf-west.org/" target="_blank" rel="noopener noreferrer">ESGF MetaGrid</a>.'
        ],
        [
          "08",
          "¿Qué licencias rigen los datos CMIP7 y esta aplicación web, y cómo debo citarla?",
          'Todos los resultados de los modelos CMIP7 se publican bajo <strong>Creative Commons Atribución 4.0 (<span class="mono">CC-BY-4.0</span>)</strong>; cita a los grupos de modelado participantes, los DOIs en ESGF-NG y el artículo de referencia de CMIP7 (<a href="https://doi.org/10.5194/gmd-18-6671-2025" target="_blank" rel="noopener noreferrer">Dunne et al., 2025</a>). <strong>CMIP7 Area Explorer</strong> es de código abierto (<a href="https://github.com/mgpcamargo/cmip7-area-explorer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Licencia MIT</a>), desarrollado en IAG/USP y archivado en Zenodo (<a href="https://doi.org/10.5281/zenodo.24599748" target="_blank" rel="noopener noreferrer"><span class="mono">10.5281/zenodo.24599748</span></a>); haz clic en <a href="#cite" onclick="openCiteModal(event)">Cómo Citar</a> en el pie de página para copiar APA o BibTeX.'
        ]
      ],
      footerSecondary: 'Desarrollado por <strong>Marcelo G. P. Camargo</strong> · Depto. de Ciencias Atmosféricas (IAG/USP) · <a href="https://github.com/mgpcamargo/cmip7-area-explorer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Licencia MIT</a> · <a href="#cite" onclick="openCiteModal(event)">Cómo Citar</a> · Los datos de modelos CMIP7 tienen licencia <strong>CC-BY-4.0</strong>.',
      citeModalTitle: "Cómo Citar",
      citeCmipTitle: "1. Citación de CMIP7 y Datos (CC-BY-4.0)",
      citeCmipBody: "Todos los datos de los modelos CMIP7 tienen licencia <strong>CC-BY-4.0</strong>. Cita a los grupos de modelado participantes, los DOIs de los conjuntos en ESGF-NG y el artículo de referencia de CMIP7:",
      citeCmipLink: "Guía CMIP7 ↗",
      citeAppTitle: "2. Citación de CMIP7 Area Explorer (Opcional)",
      citeAppNote: "Si este portal o sus scripts facilitaron tu flujo de trabajo, puedes reconocerlo usando el DOI de Zenodo a continuación:",
      btnCopyApa: "Copiar APA",
      btnCopyBibtex: "Copiar BibTeX",
      btnZenodoDoi: "DOI en Zenodo ↗",
      navQuickStart: "Inicio Rápido",
      navPreview: "Vista de Calentamiento",
      prevTitle: "Vista Previa de Calentamiento CMIP7 (ΔT)",
      prevSubtitle: 'Cambio real de temperatura del aire multimodelo CMIP7-AFT (<span class="mono">tas_tavg-h2m-hxy-u</span>) respecto a <span class="mono">1985–2014</span>.',
      prevView2D: "Mapa 2D",
      prevView3D: "Globo 3D",
      prevSpin: "Girar",
      prevPlay: "Reproducir",
      prevPause: "Pausar",
      prevScaleLabel: "ΔT (°C):",
      prevOpacity: "Opacidad",
      prevSideTitle: "Resumen Regional de Calentamiento",
      prevModelsTitle: "Modelos CMIP7-AFT Participantes",
      prevKeepInMind: "Vista calculada en grilla de 3° a partir de corridas mensuales publicadas de CMIP7-AFT (base 1985–2014). Descarga recortes completos en Explorador de Áreas para análisis formales.",
      prevBtnDownload: "Descargar datos CMIP7 de esta región →",
      prevHud2D: "Clic en país o arrastra caja · Rueda hace zoom (Shift+Arrastrar mueve)",
      prevHud3D: "Arrastra para girar · Rueda hace zoom · Clic en país para seleccionar",
      prevHud2DMobile: "Toca un país · Arrastra · Pellizca para zoom",
      prevHud3DMobile: "Arrastra p/ girar · Pellizca zoom · Toca país",
      prevHudPoint: "Lat: {lat}°, Lon: {lon}° · ΔT: {dt}",
      prevHudPointCountry: "Lat: {lat}°, Lon: {lon}° · {country} · ΔT: {dt} (clic para seleccionar)",
      prevYearLabel: "Año {yr} (media 11 años)",
      prevGlobalMean: "Media global: {val}",
      prevRangeMulti: "Rango entre modelos: {min} a {max} ({n} modelos)",
      prevRangeSingle: "1 modelo publicado en ESGF-NG para este escenario ({model})",
      prevMetaFoot: "Fuente: CMIP7-AFT en vivo en ESGF-NG ({n} modelos · base 1985–2014 · reproducible vía scripts/build_cmip7_preview.py).",
      prevAttrib: "CMIP7-AFT real ({n} modelos) · ESGF-NG",
      prevToastLoaded: "Cargado {region} ({scen} · {window}) en Explorador de Áreas.",
      step02QuickStartLink: "¿No sabes qué elegir? Abrir Inicio Rápido →",
      glossaryTip: "Consejo: Pasa el cursor o toca cualquier sigla o código subrayado en el portal para ver su explicación al instante.",
      glossarySearchPlaceholder: "Buscar siglas (ej.: STAC, CDO, ESM)...",
      glossaryBrowseAll: "Ver todos ▾",
      glossaryHideList: "Ocultar lista ▴",
      glossaryNoMatch: "Ningún término del glosario coincide con tu búsqueda.",
      popKindGlossary: "Glosario",
      popKindControl: "Ayuda del Filtro",
      popKindBranded: "Variable Estandarizada CMIP7",
      popKindVariant: "Miembro del Ensamble CMIP",
      popKindTech: "Término Técnico / Código",
      qsTitle: "¿No sabes qué descargar?",
      qsSubtitle: "Responde tres preguntas rápidas para obtener un punto de partida práctico en CMIP7 y aplícalo directamente en Explorador de Áreas conservando tu selección en el mapa.",
      qsQ1: "1. ¿Qué pregunta estás explorando?",
      qsQ2: "2. ¿Cuál es tu experiencia con datos climáticos?",
      qsQ3: "3. ¿Ventana temporal de interés?",
      qsTopicsTitle: "Explorar por Tema",
      qsTopicsDesc: "Elige un tema climático común para precargar la variable, el escenario y el período correspondientes en el Paso 02.",
      qsChecklistKicker: "Lista Sugerida de Descarga",
      qsBtnApply: "Aplicar en Explorador →",
      qsBtnLoadTopic: "Cargar en Explorador →",
      qsStep1Title: "1. Variable y Línea Base",
      qsStep2Title: "2. Período y Escenario",
      qsStep3Title: "3. Práctica de Ensamble",
      qsKeepInMind: "Ten en cuenta:",
      qsVarLabel: "Variable:",
      qsPairLabel: "Par sugerido:",
      qsToastLoaded: "Cargado: {title} ({varCode} · {exp}). Tu caja en el mapa se mantuvo intacta.",
      qsRoles: {
        planner: "Planificación e Impacto",
        student: "Estudiante / Curso",
        researcher: "Investigación Climática"
      },
      qsTimes: {
        hist: "Línea Base Histórica (1985–2014)",
        near: "Mediano Plazo (2030–2050)",
        late: "Fin de Siglo (2070–2100)"
      },
      qsGoals: {
        heat: {
          chip: "Olas de Calor",
          title: "Olas de Calor y Enfriamiento Urbano",
          level: "Planificación e Impacto",
          varKey: "tasmax",
          varCode: "tas_tmax-h2m-hxy-u",
          varSummary: "Temperatura máxima diaria del aire a 2 m.",
          realmTag: "atmos (u)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Temperatura máxima diaria a 2 m para evaluar días de calor extremo respecto a una línea base histórica.",
          keepInMind: {
            planner: "Los modelos globales (~100 km por celda) suavizan islas de calor a escala de barrio. Compara anomalías respecto a 1985–2014 con 3 a 5 modelos y usa reducción de escala local para diseño puntual.",
            student: "Descarga tanto historical (1985–2014) como un escenario futuro del mismo modelo para calcular anomalías de temperatura con precisión.",
            researcher: "Verifica la disponibilidad diaria entre distintos source_ids en el Paso 02 y combina tas_tmax con tas_tmin para estudiar cambios en la amplitud térmica diurna."
          }
        },
        flood: {
          chip: "Lluvias Extremas",
          title: "Lluvias Extremas y Evaluación de Crecidas",
          level: "Planificación e Impacto",
          varKey: "pr",
          varCode: "pr_tavg-u-hxy-u",
          varSummary: "Flujo de precipitación en superficie (mensual o diario).",
          realmTag: "atmos (u)",
          defaultExp: "scen7-h",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Flujo de precipitación para inspeccionar cambios en estaciones lluviosas y riesgo de lluvias intensas.",
          keepInMind: {
            planner: "Los modelos globales parametrizan tormentas convectivas y suelen subestimar inundaciones repentinas locales. Usa los datos crudos como señal regional, no para dimensionar drenajes urbanos.",
            student: "En CMIP la precipitación viene en kg m-2 s-1; multiplica por 86.400 en xarray para convertirla directamente a mm/día.",
            researcher: "Compara la mediana del ensamble con percentiles extremos superiores (como Rx1day o Rx5day) entre modelos con distintos esquemas convectivos."
          }
        },
        drought: {
          chip: "Agricultura y Sequía",
          title: "Agricultura y Sequía del Suelo",
          level: "Estudiante / Aplicado",
          varKey: "mrso",
          varCode: "mrso_tavg-u-hxy-lnd",
          varSummary: "Contenido total de humedad del suelo (máscara terrestre).",
          realmTag: "land (lnd)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m",
          desc: "Humedad del suelo con máscara terrestre junto con lluvia y temperatura para evaluar estrés hídrico agrícola.",
          keepInMind: {
            planner: "Los modelos de superficie definen la profundidad del suelo de forma distinta; analiza cambios porcentuales relativos a la línea base en lugar de valores absolutos en kg m-2.",
            student: "Observa el sufijo -lnd: el Paso 01 te avisará si tu caja cubre solo océano, donde las variables terrestres aparecen vacías (NaN).",
            researcher: "Combina mrso con pr y tas_tavg para separar el déficit de precipitación del aumento de la demanda evaporativa."
          }
        },
        coast: {
          chip: "Costas y Océanos",
          title: "Calentamiento Costero y Olas de Calor Marinas",
          level: "Planificación e Impacto",
          varKey: "tos",
          varCode: "tos_tavg-u-hxy-sea",
          varSummary: "Temperatura superficial del mar (máscara oceánica).",
          realmTag: "ocean (sea)",
          defaultExp: "scen7-m",
          pairText: "historical + scen7-m / scen7-h",
          desc: "Temperatura superficial del mar para ecosistemas costeros, pesca y calentamiento marino regional.",
          keepInMind: {
            planner: "Si además descargas altura del nivel del mar (zos) para riesgo costero, considera que cubre dinámica oceánica y expansión térmica; la planificación local también requiere datos de glaciares, mareas y subsidencia.",
            student: "Los modelos oceánicos suelen usar grillas 2D curvilíneas en lugar de lat/lon 1D. El script Python del Paso 03 las recorta automáticamente mediante ds.isel.",
            researcher: "Combina tos con zos_tavg-u-hxy-sea y revisa la máscara costera del grid_label en plataformas estrechas."
          }
        },
        polar: {
          chip: "Polos y Hielo Marino",
          title: "Regiones Polares y Retroceso del Hielo Marino",
          level: "Estudiante / Aplicado",
          varKey: "siconc",
          varCode: "siconc_tavg-u-hxy-u",
          varSummary: "Porcentaje de área de hielo marino (altas latitudes).",
          realmTag: "seaIce (u)",
          defaultExp: "scen7-h",
          pairText: "historical + scen7-vl / scen7-h",
          desc: "Concentración de hielo marino (%) para estudiar el retroceso estacional ártico o antártico en escenarios bajos y altos.",
          keepInMind: {
            planner: "Usa una caja oceánica de alta latitud (|lat| >= 58°, como la región Ártico en el Paso 01); las latitudes medias no contienen hielo marino.",
            student: "Los archivos de hielo marino usan grillas oceánicas (a menudo 2D curvilíneas), recortadas automáticamente por el script Python del Paso 03.",
            researcher: "Compara promedios mensuales mínimos de septiembre y máximos de marzo entre scen7-vl y scen7-h."
          }
        },
        carbon: {
          chip: "Ciclo del Carbono",
          title: "Ciclo del Carbono y Flujo Oceánico de CO2",
          level: "Investigación Climática",
          varKey: "fgco2",
          varCode: "fgco2_tavg-u-hxy-sea",
          varSummary: "Flujo descendente de masa de CO2 hacia el océano.",
          realmTag: "ocnBgchem (sea)",
          defaultExp: "esm-hist",
          pairText: "esm-hist + scen7-h",
          desc: "Simulaciones guiadas por emisiones en Modelos del Sistema Terrestre (ESM) con retroalimentación interactiva de carbono.",
          keepInMind: {
            planner: "Los experimentos guiados por emisiones (esm-hist) están diseñados para balances de carbono y estudios del sistema terrestre más que para evaluación municipal estándar.",
            student: "Asegúrate de que tu caja en el Paso 01 incluya océano; fgco2 tiene máscara oceánica (-sea) y devuelve NaN sobre tierra firme.",
            researcher: "Contrasta esm-hist frente a historical (guiado por concentraciones) para aislar la dispersión de las retroalimentaciones del ciclo del carbono."
          }
        }
      },
      qsBaselineNote: "Descarga primero historical (1985–2014) como referencia base para calcular cambios futuros de forma consistente.",
      qsTopics: {
        heat: {
          title: "Calor Extremo y Días Cálidos",
          desc: "Picos diurnos de temperatura y frecuencia de estrés térmico.",
          window: "2070–2100",
          tip: "Compara anomalías frente a 1985–2014; celdas de ~100 km suavizan islas de calor."
        },
        flood: {
          title: "Lluvia Intensa y Estación Húmeda",
          desc: "Cambios en acumulados estacionales y riesgo de tormentas fuertes.",
          window: "2070–2100",
          tip: "Señal regional solamente; tormentas convectivas se suavizan a escala global."
        },
        drought: {
          title: "Humedad del Suelo y Sequías",
          desc: "Balance hídrico superficial en cuencas agrícolas y fluviales.",
          window: "2030–2060",
          tip: "Analiza cambios porcentuales relativos en lugar de valores absolutos del suelo."
        },
        coast: {
          title: "Calentamiento Oceánico Costero",
          desc: "Temperatura superficial del mar para pesca, arrecifes y costas.",
          window: "2070–2100",
          tip: "Las grillas oceánicas 2D curvilíneas se recortan con ds.isel en el Paso 03."
        },
        polar: {
          title: "Hielo Marino Ártico y Antártico",
          desc: "Retroceso estacional del hielo en trayectorias bajas y altas.",
          window: "2050–2100",
          tip: "Requiere una caja oceánica de alta latitud (|lat| >= 58°)."
        },
        carbon: {
          title: "Absorción Oceánica de Carbono (ESM)",
          desc: "Intercambio aire-mar de CO2 en corridas guiadas por emisiones.",
          window: "1985–2014",
          tip: "Máscara oceánica (-sea); asegúrate de incluir océano abierto en tu caja."
        }
      },
      qsBaselineOnlyNote: "Usa 1985–2014 (o 1980–2020) en historical para contrastar el comportamiento del modelo con observaciones locales.",
      qsFutureLine: "Consulta {pair} en la ventana {window} para tu región seleccionada.",
      qsEnsembleByRole: {
        planner: "Selecciona al menos 3 a 5 modelos distintos en el Carrito del Paso 02 para capturar la incertidumbre entre modelos en lugar de depender de una sola simulación.",
        student: "Empieza con 1 modelo para probar tu flujo en Python y luego agrega 2 o 3 modelos más para calcular un promedio del ensamble.",
        researcher: "Mantén grid_label en Cualquier en el Paso 02, inspecciona los source_ids y variantes disponibles y regrilla a una malla común en el análisis."
      },
      controlHelp: {
        helpRealm: ["Dominio Climático (Realm)", "Filtra variables por componente físico: atmósfera (atmos), superficie terrestre (land), océano (ocean), hielo marino (seaIce) o biogeoquímica oceánica (ocnBgchem)."],
        helpExperiment: ["Experimento CMIP7", "Elige historical para referencia pasada (1850–2021), esm-hist para ciclo de carbono guiado por emisiones, o scen7-vl / scen7-m / scen7-h para escenarios futuros muy bajo, medio y alto."],
        helpGrid: ["Etiqueta de Grilla CMIP7", "Código MIP-DRS7 que identifica la grilla horizontal (ej.: g110 para atmósfera/tierra, g126 para océano). Déjalo en Cualquier salvo que compares una única grilla."],
        helpBranded: ["Variable Estandarizada CMIP7", "Código autodescriptivo con formato raiz_estad-nivel-grilla-mascara (ej.: tas_tmax-h2m-hxy-u = temp. máxima diaria a 2 m global). Pasa el cursor sobre cualquier código de la tabla para decodificarlo."],
        helpAreaStatus: ["Diagnóstico de Estado en el Área", "Comprueba si tu caja del Paso 01 cubre tierra, océano o zonas polares para avisar antes de descargar si una variable con máscara (-sea o -lnd) tendrá datos válidos."],
        helpGridCells: ["Estimación de Celdas 1°×1°", "Número aproximado de celdas estándar de 1 grado (~110 km) dentro de tu caja. Cajas muy pequeñas pueden contener solo 1 o 2 celdas de un modelo global."],
        helpDeltaT: ["Anomalía de Temperatura (ΔT)", "Cambio proyectado de temperatura del aire a 2 m (en °C) respecto a la línea base histórica 1985–2014 del propio modelo, eliminando sesgos sistemáticos."],
        helpTimelapse: ["Control Anual y Timelapse", "Cada año (2025–2100) interpola promedios móviles reales de 11 años de CMIP7-AFT (cada 5 años), mostrando la tendencia climática suave sin ruido interanual de ENSO."],
        helpModelSpread: ["Rango Entre Modelos (Incertidumbre)", "Muestra el rango desde el modelo más moderado al más cálido de CMIP7-AFT sobre tu caja. Distintos modelos responden diferente ante las mismas emisiones."],
        helpModelsList: ["Modelos del Ensamble CMIP7-AFT", "Corridas mensuales reales publicadas en ESGF-NG con histórico y ScenarioMIP emparejados. Pasa el cursor sobre cualquier modelo para ver su institución."]
      },
      techTerms: {
        historical: ["Referencia Histórica CMIP7 (1850–2021)", "Simula el clima pasado forzado por gases de efecto invernadero, aerosoles, radiación solar y volcanes observados. Base clave para calcular anomalías futuras."],
        "esm-hist": ["Simulación Histórica Guiada por Emisiones", "Corrida histórica de Modelo del Sistema Terrestre impulsada por emisiones de CO2 (ciclo del carbono interactivo) en lugar de concentraciones prescritas."],
        "scen7-vl": ["Escenario CMIP7 de Emisiones Muy Bajas", "Trayectoria de ScenarioMIP con descarbonización rápida y fuerte mitigación alineada con metas climáticas ambiciosas."],
        "scen7-m": ["Escenario CMIP7 de Emisiones Medias", "Trayectoria intermedia de ScenarioMIP, ampliamente utilizada como referencia central de planificación."],
        "scen7-h": ["Escenario CMIP7 de Emisiones Altas", "Trayectoria de emisiones altas de ScenarioMIP, útil para pruebas de estrés e impactos de fuerte calentamiento."],
        piControl: ["Simulación de Control Preindustrial", "Corrida larga con forzamientos fijos de 1850 para evaluar la variabilidad interna natural y la deriva del modelo."],
        amip: ["Simulación Atmosférica AMIP", "Experimento solo atmosférico forzado por temperatura superficial del mar y hielo marino observados."],
        "1pctCO2": ["Aumento de 1% Anual de CO2", "Experimento idealizado con incremento compuesto del 1%/año de CO2 atmosférico para diagnosticar la respuesta climática transitoria."],
        "abrupt-4xCO2": ["Aumento Abrupto de 4× CO2", "Experimento idealizado que cuadruplica instantáneamente el CO2 atmosférico para estimar la sensibilidad climática de equilibrio."],
        grid_label: ["Identificador de Grilla CMIP7", "Código MIP-DRS7 que especifica el tipo/resolución horizontal de la grilla (como g110 o g126). Mantén en Cualquier salvo comparación estricta."],
        g110: ["Grilla Estándar de Atmósfera / Tierra", "Etiqueta horizontal MIP-DRS7 más común para variables atmosféricas y terrestres en CMIP7."],
        g126: ["Grilla Estándar de Océano / Hielo Marino", "Etiqueta horizontal MIP-DRS7 estándar para variables oceánicas y de hielo marino en CMIP7."],
        g108: ["Grilla Vectorial Atmosférica", "Etiqueta MIP-DRS7 empleada en componentes vectoriales de viento atmosférico (como uas)."],
        g124: ["Grilla Vectorial Oceánica", "Etiqueta MIP-DRS7 utilizada en puntos de corriente o velocidad oceánica."],
        g216: ["Grilla CMIP7 Alternativa", "Definición horizontal MIP-DRS7 publicada por centros de modelado específicos."],
        source_id: ["Identificador del Modelo Climático", "Nombre oficial CMIP7 del modelo participante (por ejemplo UKESM1-3-LL, CanESM6-0-MR o CNRM-ESM2-1e)."],
        variant_label: ["Etiqueta del Miembro del Ensamble (RIPF)", "Identifica una corrida específica mediante r (realización), i (inicialización), p (física) y f (forzamiento), como r1i1p1f1."],
        _glb_: ["Etiqueta de Dominio Global", "Marcador en el nombre de archivo que indica que los espejos ESGF alojan archivos del globo completo antes del recorte local."],
        "intake-esgf": ["Cliente Python de Catálogo ESGF", "Paquete oficial de Python que consulta catálogos STAC de ESGF-NG y abre conjuntos CMIP7 directamente en xarray."],
        intake_esgf: ["Módulo Python de Catálogo ESGF", "Módulo importado en el Paso 03 para consultar ESGF-NG y cargar datos CMIP7 en xarray."],
        xarray: ["Librería Python de Arreglos N-D", "Librería estándar en Python para trabajar con datos climáticos multidimensionales (tiempo, lat, lon) en NetCDF4 o Zarr."],
        "ds.isel": ["Recorte por Índices (xarray)", "Selecciona porciones mediante índices enteros de la grilla (i, j) en lugar de coordenadas. Se usa automáticamente en grillas oceánicas 2D curvilíneas."],
        "ds.sel": ["Recorte por Coordenadas (xarray)", "Selecciona datos directamente por valores de latitud, longitud y fechas en grillas rectilíneas 1D."],
        assign_coords: ["Normalización de Longitudes", "Convierte longitudes de 0°..360°E a -180°..180°E para recortar sin cortes regiones que cruzan el Meridiano de Greenwich."],
        to_netcdf: ["Guardar Archivo NetCDF4 Local", "Escribe el subconjunto regional recortado de xarray en un archivo .nc independiente en tu disco."],
        to_dataset_dict: ["Cargar Datasets Seleccionados", "Descarga o abre las entradas seleccionadas del catálogo en un diccionario Python de Datasets xarray."],
        "cdo sellonlatbox": ["Recorte Regional con CDO", "Comando de Climate Data Operators que recorta un archivo .nc global a lonMin,lonMax,latMin,latMax desde la terminal."],
        sellonlatbox: ["Operador de Recorte de CDO", "Sintaxis sellonlatbox,lonMin,lonMax,latMin,latMax utilizada para recortar archivos NetCDF globales localmente."],
        esgpull: ["Descargador CLI Oficial de ESGF", "Utilidad de terminal (v0.10.0+) para gestionar descargas masivas multimodelo en estaciones Linux y clústeres HPC."],
        wget: ["Descargador HTTP de Terminal", "Herramienta de línea de comandos usada en download_cmip7.sh (la bandera -c reanuda descargas grandes interrumpidas)."],
        "360_day": ["Calendario de 360 Días", "Algunos modelos (ej.: UKESM) usan 12 meses fijos de 30 días; el Paso 03 ajusta fechas como 31/12 a 30/12 automáticamente."],
        noleap: ["Calendario de 365 Días (Sin Bisiestos)", "Calendario de modelo sin 29 de febrero; el Paso 03 ajusta fechas límite de forma segura antes del recorte temporal."],
        NaN: ["Celda Vacía / Enmascarada", "Not a Number: aparece cuando una variable solo terrestre se consulta sobre océano, o una oceánica sobre tierra firme."],
        ".nc": ["Archivo Climático NetCDF", "Formato científico binario estándar que guarda variables climáticas en grilla junto con unidades, coordenadas y metadados."],
        Globus: ["Transferencia Científica de Alta Velocidad", "Servicio de transferencia masiva disponible en ESGF MetaGrid para mover terabytes hacia centros HPC."],
        MetaGrid: ["Portal Web ESGF MetaGrid", "Portal oficial de ESGF-NG para búsqueda y transferencias Globus con inicio de sesión institucional SSO o GitHub."],
        atmos: ["Dominio Atmósfera", "Variables atmosféricas (temperatura, lluvia, presión, viento, radiación) definidas sobre tierra y océano."],
        ocean: ["Dominio Océano", "Variables marinas (TSM, altura del mar, salinidad) válidas únicamente en celdas oceánicas (-sea)."],
        land: ["Dominio Superficie Terrestre", "Variables continentales (humedad del suelo, índice de área foliar) válidas solo sobre tierra (-lnd)."],
        seaIce: ["Dominio Hielo Marino", "Variables criosféricas polares (como fracción de hielo marino) relevantes principalmente en altas latitudes (|lat| >= 58°)."],
        ocnBgchem: ["Dominio Biogeoquímica Oceánica", "Flujos marinos de carbono y biogeoquímica (como absorción oceánica de CO2) válidos en celdas oceánicas (-sea)."],
        mon: ["Frecuencia Mensual", "Un paso temporal por mes (archivos más livianos, ideales para ciclos estacionales y tendencias de largo plazo)."],
        day: ["Frecuencia Diaria", "Un paso temporal por día (archivos más grandes, necesarios para olas de calor, lluvias intensas e índices extremos)."],
        tas_tmax: ["Temp. Máxima Diaria a 2 m (Raíz+Estad.)", "Prefijo CMIP7 para temperatura máxima diaria del aire a 2 m (código completo: tas_tmax-h2m-hxy-u)."],
        tas_tmin: ["Temp. Mínima Diaria a 2 m (Raíz+Estad.)", "Prefijo CMIP7 para temperatura mínima diaria del aire a 2 m (código completo: tas_tmin-h2m-hxy-u)."],
        tas_tavg: ["Temp. Media del Aire a 2 m (Raíz+Estad.)", "Prefijo CMIP7 para promedio temporal de temperatura del aire a 2 m (código completo: tas_tavg-h2m-hxy-u)."],
        mrso: ["Humedad Total del Suelo (ID de Variable)", "Variable terrestre (-lnd) de contenido total de humedad del suelo (código completo: mrso_tavg-u-hxy-lnd)."],
        zos: ["Altura del Nivel del Mar (ID de Variable)", "Variable oceánica (-sea) de altura dinámica de la superficie del mar sobre el geoide (zos_tavg-u-hxy-sea)."],
        tos: ["Temperatura Superficial del Mar (ID)", "Variable oceánica (-sea) de temperatura superficial del mar (código completo: tos_tavg-u-hxy-sea)."],
        siconc: ["Porcentaje de Hielo Marino (ID)", "Concentración de hielo marino en % para altas latitudes (código completo: siconc_tavg-u-hxy-u)."],
        fgco2: ["Flujo Oceánico de CO2 (ID de Variable)", "Flujo descendente de masa de CO2 hacia el océano con máscara -sea (fgco2_tavg-u-hxy-sea)."],
        "Natural Earth": ["Proyección Natural Earth", "Proyección mundial pseudocilíndrica equilibrada para minimizar distorsiones de forma y área continental."],
        Equirectangular: ["Proyección Equirrectangular (Plate Carrée)", "Cuadrícula recta de latitud y longitud donde las cajas geográficas forman rectángulos exactos en pantalla."],
        "ACCESS-ESM1-6": ["ACCESS-ESM1-6 (CSIRO · Australia)", "Simulador Climático y del Sistema Terrestre Australiano v1.6 desarrollado por CSIRO y el Consorcio ACCESS."],
        "CanESM6-0-MR": ["CanESM6-0-MR (CCCma · Canadá)", "Modelo del Sistema Terrestre Canadiense v6.0 (resolución media) desarrollado por Environment and Climate Change Canada."],
        "UKCM2-0-LL": ["UKCM2-0-LL (UKNCSP · Reino Unido)", "Modelo Climático del Reino Unido v2.0 desarrollado por la Met Office británica y NERC."],
        "UKESM1-3-LL": ["UKESM1-3-LL (UKNCSP · Reino Unido)", "Modelo del Sistema Terrestre del Reino Unido v1.3 acoplando clima físico, biogeoquímica, aerosoles y carbono terrestre."]
      },
      decoder: {
        roots: {
          tas: "Temperatura del aire",
          pr: "Precipitación",
          psl: "Presión al nivel del mar",
          uas: "Viento zonal",
          rsds: "Radiación solar en superficie",
          tos: "Temperatura superficial del mar",
          zos: "Altura del nivel del mar",
          sos: "Salinidad superficial del mar",
          mrso: "Humedad del suelo",
          lai: "Índice de área foliar",
          siconc: "Concentración de hielo marino",
          fgco2: "Flujo oceánico de CO2"
        },
        stats: {
          tavg: "Promedio",
          tmax: "Máx. diaria",
          tmin: "Mín. diaria",
          tsum: "Suma",
          tpt: "Instantáneo"
        },
        levels: {
          h2m: "2 m de altura",
          h10m: "10 m de altura",
          u: "Superficie"
        },
        grids: {
          hxy: "Grilla 2D"
        },
        masks: {
          u: "Global",
          sea: "Solo océano",
          lnd: "Solo tierra"
        },
        brandedTitle: "{root} · {stat}",
        brandedFmt: "{level} · {grid} · {mask}",
        variantTitle: "Miembro del ensamble {code}",
        variantFmt: "Corrida #{r} · Inic. #{i} · Física #{p} · Forzamiento #{f}"
      }
    }
  };

  function normalizeLang(raw) {
    const v = String(raw || "").trim().toLowerCase();
    if (v === "pt" || v === "pt-br" || v === "pt_br") return "pt";
    if (v === "es" || v === "es-es" || v === "es-la" || v === "es-419") return "es";
    return "en";
  }

  function detectInitialLang() {
    if (typeof location !== "undefined") {
      const q = new URLSearchParams(location.search || "").get("lang");
      if (q) return normalizeLang(q);
      const rawHash = (location.hash || "").replace(/^#/, "");
      const h = new URLSearchParams(rawHash).get("lang");
      if (h) return normalizeLang(h);
    }
    try { localStorage.removeItem("cmip7_lang"); } catch (_) {}
    return "en";
  }

  let currentLang = detectInitialLang();

  function t(key, vars) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    let val = dict[key];
    if (val === undefined) val = TRANSLATIONS.en[key];
    if (typeof val !== "string") return val;
    if (!vars) return val;
    return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
  }

  function translateRegionName(name) {
    const entry = PRESET_NAMES[name];
    if (!entry) return name;
    return entry[currentLang] || entry.en;
  }

  function translateVarDesc(rowKey, fallback) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    return (dict.varDescs && dict.varDescs[rowKey]) || fallback;
  }

  function applyDomTranslations() {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    document.documentElement.lang = dict.htmlLang || "en";
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      const key = el.getAttribute("data-i18n-html");
      const val = t(key);
      if (typeof val === "string") el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-title]").forEach(el => {
      const key = el.getAttribute("data-i18n-title");
      const val = t(key);
      if (typeof val === "string") {
        el.title = val;
        if (el.hasAttribute("aria-label")) el.setAttribute("aria-label", val);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = t(key);
      if (typeof val === "string") el.placeholder = val;
    });

    const vgLink = document.getElementById("visual-guide-link");
    if (vgLink) vgLink.setAttribute("href", dict.visualGuidePdf);

    // Render Glossary table rows
    const glossaryBody = document.getElementById("glossary-tbody");
    if (glossaryBody && Array.isArray(dict.glossary)) {
      glossaryBody.innerHTML = dict.glossary.map(([acro, meaning, expl]) => `
        <tr>
          <td class="mono glossary-acronym">${acro}</td>
          <td class="glossary-meaning">${meaning}</td>
          <td class="muted">${expl}</td>
        </tr>
      `).join("");
    }

    // Render FAQ items (preserving collapsed state on language switch)
    const faqList = document.getElementById("faq-list");
    if (faqList && Array.isArray(dict.faqs)) {
      const openStates = Array.from(faqList.querySelectorAll("details.faq-item")).map(d => d.open);
      faqList.innerHTML = dict.faqs.map(([num, q, a], idx) => `
        <details class="faq-item"${openStates[idx] ? " open" : ""}>
          <summary><span class="faq-num mono">${num}</span> ${q}</summary>
          <div class="faq-body muted" data-gloss-scope>${a}</div>
        </details>
      `).join("");
    }

    // Update discrete language switcher active states
    ["en", "pt", "es"].forEach(code => {
      const btn = document.getElementById("lang-btn-" + code);
      if (btn) {
        btn.classList.toggle("active", code === currentLang);
        btn.setAttribute("aria-pressed", code === currentLang ? "true" : "false");
      }
    });
  }

  function setLanguage(lang, persist) {
    const next = normalizeLang(lang);
    currentLang = next;
    if (persist !== false) {
      try {
        const url = new URL(window.location.href);
        if (next === "en") url.searchParams.delete("lang");
        else url.searchParams.set("lang", next);
        window.history.replaceState({}, "", url.toString());
      } catch (_) {}
    }
    applyDomTranslations();
    if (typeof window.__onLanguageChanged === "function") {
      window.__onLanguageChanged(next);
    }
  }

  window.CMIP7_I18N = {
    getLang: () => currentLang,
    setLanguage,
    t,
    getDict: () => TRANSLATIONS[currentLang] || TRANSLATIONS.en,
    translateRegionName,
    translateVarDesc,
    applyDomTranslations
  };

  window.setLanguage = (lang) => setLanguage(lang, true);
})();
