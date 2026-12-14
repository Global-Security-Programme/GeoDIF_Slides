// ----------------------------------------------------------------------
// Shared by maps 3-5 of the OAS presentation: the three countries, their
// start views, their poverty / security indicators, and the country buttons.
//
// The indicators are not the same in the three countries (different sources,
// scales and, for security, direction), so each country keeps its own five
// classes (from its map in GeoDIF_LAC) and all three are coloured with the
// same five-step ramps. data/admin.geojson holds each unit's class in
// "pov_c" and "sec_c" (0-4), made by scripts/make_oas_data.py.
// ----------------------------------------------------------------------
// Spanish when the map was opened with ?lang=es (see js/i18n.js)
const ES = window.GEODIF_LANG === "es";
const L = (en, es) => (ES ? es : en);

const OAS = {
  // Start view: the three countries together
  ALL_BOUNDS: [[-92, -56], [-58, 15]],

  // Same ramps as the country maps
  POV_COLORS: ["#f4c7c3", "#e09a95", "#c2737c", "#965a76", "#6b3d66"],   // light pink -> plum
  SEC_COLORS: ["#dcd6ec", "#b6a9d6", "#8f7bbd", "#6a4ea3", "#45207f"],   // light lavender -> deep purple

  COUNTRIES: [
    { name: "Colombia",   bounds: [[-82.5, -4.5], [-66.5, 13.6]],
      pov: { short: L("Poverty (IPM)", "Pobreza (IPM)"),
             title: L("Multidimensional<br>Poverty Index (IPM)", "Índice de Pobreza<br>Multidimensional (IPM)"),
             breaks: [0.039, 0.068, 0.135, 0.232], min: 0.008, max: 0.245, digits: 3, unit: "",
             note: L("DANE, 2025 · higher = poorer", "DANE, 2025 · mayor = más pobreza") },
      sec: { short: L("Security (INS-4)", "Seguridad (INS-4)"),
             title: L("Security and<br>Justice (INS-4)", "Seguridad y<br>Justicia (INS-4)"),
             breaks: [5.55, 6.30, 6.87, 7.70], min: 4.36, max: 8.09, digits: 2, unit: "",
             note: L("Departmental Competitiveness Index, 2025 · higher = safer",
                     "Índice Departamental de Competitividad, 2025 · mayor = más seguridad") } },
    { name: "Costa Rica", bounds: [[-86.0, 8.0], [-82.5, 11.25]],
      pov: { short: L("Poverty (IPM)", "Pobreza (IPM)"),
             title: L("Multidimensional<br>Poverty Index (IPM)", "Índice de Pobreza<br>Multidimensional (IPM)"),
             breaks: [0.03, 0.04, 0.06, 0.11], min: 0.01, max: 0.19, digits: 2, unit: "",
             note: L("UNDP, 2026 · higher = poorer", "PNUD, 2026 · mayor = más pobreza") },
      sec: { short: L("Public Safety (PUB)", "Seguridad Pública (PUB)"),
             title: L("Public Safety<br>Index (PUB)", "Índice de Seguridad<br>Pública (PUB)"),
             breaks: [0.70, 0.82, 0.89, 0.95], min: 0.60, max: 0.99, digits: 2, unit: "",
             note: L("UNDP, 2026 · higher = safer", "PNUD, 2026 · mayor = más seguridad") } },
    { name: "Chile",      bounds: [[-78, -57], [-64.5, -12]],
      pov: { short: L("Poverty (MPI)", "Pobreza (MPI)"),
             title: L("Multidimensional<br>Poverty (MPI, % households)", "Pobreza Multidimensional<br>(MPI, % de hogares)"),
             breaks: [8.70, 11.00, 13.42, 15.40], min: 4.09, max: 17.24, digits: 1, unit: "%",
             note: L("CASEN, 2024 · higher = poorer", "CASEN, 2024 · mayor = más pobreza") },
      sec: { short: L("Perceived Insecurity (PCOS)", "Percepción de Inseguridad (PCOS)"),
             title: L("Perceived Insecurity<br>(PCOS)", "Percepción de<br>Inseguridad (PCOS)"),
             breaks: [0.550, 0.606, 0.699, 0.751], min: 0.369, max: 0.751, digits: 3, unit: "",
             note: L("ENUSC, 2025 · higher = more insecure", "ENUSC, 2025 · mayor = más inseguridad") } }
  ],

  // Credits for the indicator layers (bottom right)
  ADMIN_ATTRIBUTION:
    L('Indicators: ', 'Indicadores: ') + '<a href="https://www.dane.gov.co/index.php/estadisticas-por-tema/pobreza-y-condiciones-de-vida/pobreza-multidimensional">DANE</a>, ' +
    '<a href="https://compite.com.co/wp-content/uploads/IDC-2025_COMPLETO.pdf">CPC &amp; U. del Rosario</a>, ' +
    '<a href="https://observatorio.ministeriodesarrollosocial.gob.cl/storage/docs/casen/2024/Resultados_pobreza_multidimensional_Casen_2024.pdf">CASEN 2024</a>, ' +
    '<a href="https://www.ine.gob.cl/estadisticas/sociales/seguridad-publica-y-justicia/seguridad-ciudadana">INE ENUSC 2025</a>, ' + L('UNDP Costa Rica · Cantons: ', 'PNUD Costa Rica · Cantones: ') + '<a href="https://www.geoboundaries.org/">geoBoundaries</a>'
};
OAS.byName = Object.fromEntries(OAS.COUNTRIES.map(c => [c.name, c]));

// Country filter: each flow, location, seizure and unit carries "_country"
OAS.active = new Set(OAS.COUNTRIES.map(c => c.name));
OAS.countryFilter = () => ["in", ["get", "_country"], ["literal", [...OAS.active]]];

// "Country" block in the legend: a small white square + name per country; click to hide / show
OAS.countryLegend = function (legend, onChange) {
  legend.insertAdjacentHTML("beforeend", `<h4>${L("Country", "País")}</h4>`);
  OAS.COUNTRIES.forEach(({ name }) => {
    const item = document.createElement("div");
    item.className = "legend-item" + (OAS.active.has(name) ? "" : " off");
    item.innerHTML = `<div class="ctry"></div><span>${name}</span>`;
    item.onclick = () => {
      OAS.active.has(name) ? OAS.active.delete(name) : OAS.active.add(name);
      item.classList.toggle("off", !OAS.active.has(name));
      onChange();
    };
    legend.appendChild(item);
  });
};

// Buttons at the top right of the map: "All countries", then one per country; each zooms there.
// onSelect(name or null) is called after a click (null = all countries).
OAS.addCountryButtons = function (map, onSelect = () => {}) {
  const css = document.createElement("style");
  css.textContent = `
    #country-buttons { position: absolute; top: 12px; right: 12px; z-index: 4;
      display: flex; background: #222222; border-radius: 6px; padding: 3px; gap: 2px; }
    #country-buttons button { border: 0; background: transparent; color: #cccccc; font-size: 13px;
      padding: 5px 11px; border-radius: 4px; cursor: pointer; white-space: nowrap; }
    #country-buttons button:hover { color: #ffffff; }
    #country-buttons button.on { background: #f2f2f2; color: #002147; }
    @media (max-width: 520px) { #country-buttons button { padding: 4px 7px; font-size: 12px; } }`;
  document.head.appendChild(css);
  const bar = document.createElement("div");
  bar.id = "country-buttons";
  const choices = [[L("All countries", "Todos los países"), null], ...OAS.COUNTRIES.map(c => [c.name, c.name])];
  choices.forEach(([label, name]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (name === null) b.className = "on";
    b.onclick = () => {
      bar.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      map.fitBounds(name ? OAS.byName[name].bounds : OAS.ALL_BOUNDS, { padding: 20 });
      onSelect(name);
    };
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
};

// Colour of a unit: its class (0-4) picks the colour from the ramp
OAS.classColor = (field, colors) => ["match", ["get", field], ...colors.flatMap((c, i) => [i, c]), "#cccccc"];

// Stepped colour bar with the class limits of one country underneath
OAS.stepsHtml = (ind, colors) =>
  `<div class="steps">${colors.map(c => `<div style="background:${c}"></div>`).join("")}</div>` +
  `<div class="ramp-labels">${[ind.min, ...ind.breaks, ind.max].map(v => `<span>${v.toFixed(ind.digits)}</span>`).join("")}</div>`;

// Same bar for all countries together: only "lower" / "higher", with one line per country
OAS.stepsAllHtml = (key, colors) =>
  `<div class="steps">${colors.map(c => `<div style="background:${c}"></div>`).join("")}</div>` +
  `<div class="ramp-labels"><span>${L("Lower", "Menor")}</span><span>${L("Higher", "Mayor")}</span></div>` +
  `<div class="ind-notes">${OAS.COUNTRIES.map(c => `<div><b>${c.name}:</b> ${c[key].short.replace("<br>", " ")} – ${c[key].note.replace(/^.*· /, "")}</div>`).join("")}</div>`;

// Hover box of a unit: its name, then its two values with this country's indicator names
OAS.unitInfo = function (p) {
  const c = OAS.byName[p._country];
  const row = (ind, v) => `<div><span class="label">${ind.short}:</span> ${Number(v).toFixed(ind.digits)}${ind.unit}</div>`;
  return `<b>${p.name}</b><div><span class="label">${ES ? window.GEODIF_VALUE(p.unit) : p.unit}, ${p._country}</span></div>` + row(c.pov, p.pov) + row(c.sec, p.sec);
};
