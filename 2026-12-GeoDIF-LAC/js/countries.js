// ----------------------------------------------------------------------
// Shared by maps 3-5 of the GeoDIF-LAC presentation: the four countries, their
// start views, their poverty / security indicators, and the country buttons.
// (Same as 2026-12-OAS/js/oas.js, with Jamaica added.)
//
// The indicators are not the same in the four countries (different sources,
// scales and, for security, direction), so each country keeps its own five
// classes (from its map in GeoDIF_LAC) and all four are coloured with the
// same five-step ramps. data/admin.geojson holds each unit's class in
// "pov_c" and "sec_c" (0-4), made by scripts/make_lac_data.py.
// ----------------------------------------------------------------------
const LAC = {
  // Start view: the four countries together (north edge raised to take in Jamaica)
  ALL_BOUNDS: [[-92, -56], [-58, 19]],

  // Same ramps as the country maps
  POV_COLORS: ["#f4c7c3", "#e09a95", "#c2737c", "#965a76", "#6b3d66"],   // light pink -> plum
  SEC_COLORS: ["#dcd6ec", "#b6a9d6", "#8f7bbd", "#6a4ea3", "#45207f"],   // light lavender -> deep purple

  COUNTRIES: [
    { name: "Colombia",   bounds: [[-82.5, -4.5], [-66.5, 13.6]],
      pov: { short: "Poverty (IPM)", title: "Multidimensional<br>Poverty Index (IPM)",
             breaks: [0.039, 0.068, 0.135, 0.232], min: 0.008, max: 0.245, digits: 3, unit: "",
             note: "DANE, 2025 · higher = poorer" },
      sec: { short: "Security (INS-4)", title: "Security and<br>Justice (INS-4)",
             breaks: [5.55, 6.30, 6.87, 7.70], min: 4.36, max: 8.09, digits: 2, unit: "",
             note: "Departmental Competitiveness Index, 2025 · higher = safer" } },
    { name: "Costa Rica", bounds: [[-86.0, 8.0], [-82.5, 11.25]],
      pov: { short: "Poverty (IPM)", title: "Multidimensional<br>Poverty Index (IPM)",
             breaks: [0.03, 0.04, 0.06, 0.11], min: 0.01, max: 0.19, digits: 2, unit: "",
             note: "UNDP, 2026 · higher = poorer" },
      sec: { short: "Public Safety (PUB)", title: "Public Safety<br>Index (PUB)",
             breaks: [0.70, 0.82, 0.89, 0.95], min: 0.60, max: 0.99, digits: 2, unit: "",
             note: "UNDP, 2026 · higher = safer" } },
    { name: "Chile",      bounds: [[-78, -57], [-64.5, -12]],
      pov: { short: "Poverty (MPI)", title: "Multidimensional<br>Poverty (MPI, % households)",
             breaks: [8.70, 11.00, 13.42, 15.40], min: 4.09, max: 17.24, digits: 1, unit: "%",
             note: "CASEN, 2024 · higher = poorer" },
      sec: { short: "Perceived Insecurity (PCOS)", title: "Perceived Insecurity<br>(PCOS)",
             breaks: [0.550, 0.606, 0.699, 0.751], min: 0.369, max: 0.751, digits: 3, unit: "",
             note: "ENUSC, 2025 · higher = more insecure" } },
    { name: "Jamaica",    bounds: [[-78.5, 17.6], [-76.1, 18.6]],
      pov: { short: "Poverty (MPI)", title: "Multidimensional<br>Poverty (MPI, % population)",
             breaks: [8.6, 11.2, 14.3, 17.8], min: 4.0, max: 20.5, digits: 1, unit: "%",
             note: "PIOJ, 2018 · higher = poorer" },
      sec: { short: "Feeling Unsafe at Night", title: "Feeling Unsafe<br>at Night (% people)",
             breaks: [20.7, 26.6, 31.3, 35.7], min: 15.2, max: 37.4, digits: 1, unit: "%",
             note: "STATIN JNCVS, 2019 · higher = more insecure" } }
  ],

  // Credits for the indicator layers (bottom right)
  ADMIN_ATTRIBUTION:
    'Indicators: <a href="https://www.dane.gov.co/index.php/estadisticas-por-tema/pobreza-y-condiciones-de-vida/pobreza-multidimensional">DANE</a>, ' +
    '<a href="https://compite.com.co/wp-content/uploads/IDC-2025_COMPLETO.pdf">CPC &amp; U. del Rosario</a>, ' +
    '<a href="https://observatorio.ministeriodesarrollosocial.gob.cl/storage/docs/casen/2024/Resultados_pobreza_multidimensional_Casen_2024.pdf">CASEN 2024</a>, ' +
    '<a href="https://www.ine.gob.cl/estadisticas/sociales/seguridad-publica-y-justicia/seguridad-ciudadana">INE ENUSC 2025</a>, UNDP Costa Rica, ' +
    'PIOJ National MPI, STATIN JNCVS 2019 · ' +
    'Cantons: <a href="https://www.geoboundaries.org/">geoBoundaries</a>'
};
LAC.byName = Object.fromEntries(LAC.COUNTRIES.map(c => [c.name, c]));

// Country filter: each flow, location, seizure and unit carries "_country"
LAC.active = new Set(LAC.COUNTRIES.map(c => c.name));
LAC.countryFilter = () => ["in", ["get", "_country"], ["literal", [...LAC.active]]];

// "Country" block in the legend: a small white square + name per country; click to hide / show
LAC.countryLegend = function (legend, onChange) {
  legend.insertAdjacentHTML("beforeend", "<h4>Country</h4>");
  LAC.COUNTRIES.forEach(({ name }) => {
    const item = document.createElement("div");
    item.className = "legend-item" + (LAC.active.has(name) ? "" : " off");
    item.innerHTML = `<div class="ctry"></div><span>${name}</span>`;
    item.onclick = () => {
      LAC.active.has(name) ? LAC.active.delete(name) : LAC.active.add(name);
      item.classList.toggle("off", !LAC.active.has(name));
      onChange();
    };
    legend.appendChild(item);
  });
};

// Buttons at the top right of the map: "All countries", then one per country; each zooms there.
// onSelect(name or null) is called after a click (null = all countries).
LAC.addCountryButtons = function (map, onSelect = () => {}) {
  const css = document.createElement("style");
  css.textContent = `
    #country-buttons { position: absolute; top: 12px; right: 12px; z-index: 4;
      display: flex; background: #222222; border-radius: 6px; padding: 3px; gap: 2px; }
    #country-buttons button { border: 0; background: transparent; color: #cccccc; font-size: 13px;
      padding: 5px 11px; border-radius: 4px; cursor: pointer; white-space: nowrap; }
    #country-buttons button:hover { color: #ffffff; }
    #country-buttons button.on { background: #f2f2f2; color: #002147; }
    /* swipe maps (4, 5): the side labels sit at the top centre, so the buttons go just below them */
    body:has(.side) #country-buttons { top: 48px; }
    @media (max-width: 520px) { #country-buttons button { padding: 4px 7px; font-size: 12px; } }`;
  document.head.appendChild(css);
  const bar = document.createElement("div");
  bar.id = "country-buttons";
  const choices = [["All countries", null], ...LAC.COUNTRIES.map(c => [c.name, c.name])];
  choices.forEach(([label, name]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (name === null) b.className = "on";
    b.onclick = () => {
      bar.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      map.fitBounds(name ? LAC.byName[name].bounds : LAC.ALL_BOUNDS, { padding: 20 });
      onSelect(name);
    };
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
};

// Colour of a unit: its class (0-4) picks the colour from the ramp
LAC.classColor = (field, colors) => ["match", ["get", field], ...colors.flatMap((c, i) => [i, c]), "#cccccc"];

// Stepped colour bar with the class limits of one country underneath
LAC.stepsHtml = (ind, colors) =>
  `<div class="steps">${colors.map(c => `<div style="background:${c}"></div>`).join("")}</div>` +
  `<div class="ramp-labels">${[ind.min, ...ind.breaks, ind.max].map(v => `<span>${v.toFixed(ind.digits)}</span>`).join("")}</div>`;

// Same bar for all countries together: only "lower" / "higher", with one line per country
LAC.stepsAllHtml = (key, colors) =>
  `<div class="steps">${colors.map(c => `<div style="background:${c}"></div>`).join("")}</div>` +
  `<div class="ramp-labels"><span>Lower</span><span>Higher</span></div>` +
  `<div class="ind-notes">${LAC.COUNTRIES.map(c => `<div><b>${c.name}:</b> ${c[key].short.replace("<br>", " ")} – ${c[key].note.replace(/^.*· /, "")}</div>`).join("")}</div>`;

// Hover box of a unit: its name, then its two values with this country's indicator names
LAC.unitInfo = function (p) {
  const c = LAC.byName[p._country];
  const row = (ind, v) => `<div><span class="label">${ind.short}:</span> ${Number(v).toFixed(ind.digits)}${ind.unit}</div>`;
  return `<b>${p.name}</b><div><span class="label">${p.unit}, ${p._country}</span></div>` + row(c.pov, p.pov) + row(c.sec, p.sec);
};
