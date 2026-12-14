// ----------------------------------------------------------------------
// English / Spanish for the five OAS maps.
//
// A map opens in Spanish when its address ends in ?lang=es (the button on the
// landing page adds it). In English this file does nothing.
// In Spanish it:
//   I.   translates the legend, buttons and notes (any text in the UI dictionary)
//   II.  translates the hover boxes: column names and the coded values
//        (place names written as free text in the data stay as recorded)
//   III. shows country, sea and main city names on the basemap in Spanish
//
// Load it after shared/js/info.js and before js/oas.js.
// To fix or add a translation, edit the dictionaries below.
// ----------------------------------------------------------------------
window.GEODIF_LANG = new URLSearchParams(location.search).get("lang") === "es" ? "es" : "en";

(function () {
  if (window.GEODIF_LANG !== "es") return;
  document.documentElement.lang = "es";

  // ------------------------------------------------------------------
  // I. Interface text (legends, buttons, notes, credits, page titles)
  // ------------------------------------------------------------------
  const UI = {
    "Country": "País",
    "Illicit Flow Type": "Tipo de flujo ilícito",
    "Illicit flow type": "Tipo de flujo ilícito",
    "Drugs": "Drogas", "Weapons": "Armas", "People": "Personas", "Other": "Otros",
    "Geographic level": "Nivel geográfico",
    "National": "Nacional", "Subnational": "Subnacional",
    "Conflict events": "Eventos de conflicto",
    "Less": "Menos", "More": "Más", "Lower": "Menor", "Higher": "Mayor",
    "Locations": "Ubicaciones",
    "Trafficking hub": "Centro de tráfico",
    "Single-flow site": "Sitio de flujo único",
    "Seizures": "Incautaciones",
    "Seizure location": "Lugar de incautación",
    "Multidimensional poverty": "Pobreza multidimensional",
    "Poverty": "Pobreza", "Security": "Seguridad",
    "All countries": "Todos los países",
    "Back to start": "Volver al inicio",
    "Click to hide / show": "Clic para ocultar / mostrar",
    "Click an item or title to hide / show": "Clic en un elemento o título para ocultar / mostrar",
    "Drag the divider to compare": "Arrastre el divisor para comparar",
    "Classes are set within each country. Choose a country (top right) for its values.":
      "Las clases se definen dentro de cada país. Elija un país (arriba a la derecha) para ver sus valores.",
    "· Data: GSP, University of Oxford": "· Datos: GSP, Universidad de Oxford",
    "Conflict:": "Conflicto:",
    // page titles (browser tab)
    "GeoDIF: Global Connections (Colombia, Costa Rica, Chile)": "GeoDIF: Conexiones globales (Colombia, Costa Rica, Chile)",
    "GeoDIF: Types of Illicit Flows (Colombia, Costa Rica, Chile)": "GeoDIF: Tipos de flujos ilícitos (Colombia, Costa Rica, Chile)",
    "GeoDIF: Seizures (Colombia, Costa Rica, Chile)": "GeoDIF: Incautaciones (Colombia, Costa Rica, Chile)",
    "GeoDIF: Socioeconomic and Security Correlates (Colombia, Costa Rica, Chile)": "GeoDIF: Correlatos socioeconómicos y de seguridad (Colombia, Costa Rica, Chile)",
    "GeoDIF: Integrated Data Map (Colombia, Costa Rica, Chile)": "GeoDIF: Mapa de datos integrados (Colombia, Costa Rica, Chile)"
  };

  // Text with a changing part: the titles over the swipe maps' colour bars and the divider labels
  const RULES = [
    [/^◀ Left: (.+)$/,  m => "◀ Izquierda: " + (tr(m[1]) || m[1])],
    [/^Right ▶: (.+)$/, m => "Derecha ▶: " + (tr(m[1]) || m[1])],
    [/^◀ (.+)$/,        m => tr(m[1]) && "◀ " + tr(m[1])],
    [/^(.+) ▶$/,        m => tr(m[1]) && tr(m[1]) + " ▶"]
  ];

  // Translation of one piece of text, or null if there is none. Spaces around it are kept.
  function tr(text) {
    const [, pre, core, post] = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!core) return null;
    if (UI[core]) return pre + UI[core] + post;
    for (const [re, fn] of RULES) {
      const m = core.match(re);
      const out = m && fn(m);
      if (out) return pre + out + post;
    }
    return null;
  }

  // Translate every text in the page, and keep doing it as the maps build their legends
  const SKIP = new Set(["SCRIPT", "STYLE"]);
  function translateTree(root) {
    if (root.nodeType === 3) {
      const t = tr(root.nodeValue);
      if (t !== null && t !== root.nodeValue) root.nodeValue = t;
      return;
    }
    if (root.nodeType !== 1 || SKIP.has(root.tagName) || root.id === "tooltip") return;
    if (root.title) { const t = tr(root.title); if (t) root.title = t; }
    root.childNodes.forEach(translateTree);
  }
  new MutationObserver(list => list.forEach(m => {
    if (m.type === "characterData") translateTree(m.target);
    else m.addedNodes.forEach(translateTree);
  })).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener("DOMContentLoaded", () => {
    translateTree(document.body);
    const t = tr(document.title); if (t) document.title = t;
  });

  // ------------------------------------------------------------------
  // II. Hover boxes
  // ------------------------------------------------------------------
  // Column names (as in the spreadsheets)
  const COLUMNS = {
    "case": "Caso",
    "flow status": "Estado del flujo",
    "origin": "Origen",
    "illicit flow type": "Tipo de flujo ilícito",
    "simultaneous illicit flows": "Flujos ilícitos simultáneos",
    "illicit flow description": "Descripción del flujo ilícito",
    "mode of transport": "Modo de transporte",
    "means of transport": "Medio de transporte",
    "from geographic level": "Nivel geográfico de origen",
    "to geographic level": "Nivel geográfico de destino",
    "location": "Ubicación",
    "geographic level": "Nivel geográfico",
    "location type": "Tipo de ubicación",
    "role in illicit flows": "Rol en los flujos ilícitos",
    "actors": "Actores",
    "border proximity": "Proximidad a la frontera",
    "within 50 km of a border": "A menos de 50 km de una frontera",
    "within 100 km of a border": "A menos de 100 km de una frontera",
    "seizure location": "Lugar de incautación",
    "from": "Desde", "to": "Hacia"
  };

  // Coded values (matched without regard to capitals; typos in the data are covered too)
  const VALUES = {
    // yes / no, status, types
    "yes": "sí", "no": "no", "illicit": "ilícito", "licit": "lícito",
    "drugs": "drogas", "weapons": "armas", "other": "otros", "people": "personas",
    // geographic level, location type, role
    "country": "país", "locality": "localidad", "state/province": "estado/provincia",
    "route location": "punto de ruta", "single-flow site": "sitio de flujo único", "trafficking hub": "centro de tráfico",
    "market": "mercado", "supply": "oferta", "transit": "tránsito",
    // mode and means of transport
    "air": "aéreo", "inland waterway": "fluvial", "land": "terrestre", "maritime": "marítimo",
    "speed boats": "lanchas rápidas", "air cargo": "carga aérea", "airplanes": "aviones", "plane": "avión",
    "ambulances": "ambulancias", "barges": "barcazas", "buses": "buses", "cargo": "carga", "cars": "automóviles",
    "dhows/boats": "dhows/embarcaciones", "go-fast boats and drug-submarines": "lanchas go-fast y narcosubmarinos",
    "human couriers": "correos humanos", "luggage": "equipaje", "maritime cargo": "carga marítima",
    "on foot": "a pie", "parcel mail": "correo postal", "parcel shipments": "envíos de paquetes",
    "semi-submersibles": "semisumergibles", "shipment container": "contenedor", "submarines": "submarinos",
    "trucks/vans": "camiones/furgonetas", "vehicle": "vehículo", "vehicles": "vehículos", "vessels": "embarcaciones",
    // illicit flow description
    "ammunition": "munición", "amphetamine": "anfetamina", "anti-personnel landmines": "minas antipersonal",
    "butterflies and birds": "mariposas y aves", "cannabis plants": "plantas de cannabis", "cannibas": "cannabis",
    "chemical precursors": "precursores químicos", "clonazepam": "clonazepam", "coca paste": "pasta de coca",
    "cocaine": "cocaína", "coccaine": "cocaína", "cocaine hydrochloride": "clorhidrato de cocaína",
    "cocaine: ketamine": "cocaína: ketamina", "counterfit pharmaceuticals": "medicamentos falsificados",
    "creepy marijuana": "marihuana creepy", "marijuana creepy": "marihuana creepy", "dmt (ayahuasca)": "DMT (ayahuasca)",
    "diazepam": "diazepam", "drug precursors": "precursores de drogas", "drugs precursors": "precursores de drogas",
    "ecstacy": "éxtasis", "ecstasy": "éxtasis", "ecstasy/mdma": "éxtasis/MDMA", "explosives": "explosivos",
    "fentanyl": "fentanilo", "firearms": "armas de fuego", "fussile": "fusiles", "gold": "oro", "granades": "granadas",
    "hashish": "hachís", "high red used for cannabis": "high red (usado para cannabis)", "ketamine": "ketamina",
    "liquid cocaine": "cocaína líquida", "marihuana": "marihuana", "marijuana": "marihuana",
    "methamphetamine": "metanfetamina", "multiple weapons": "armas diversas", "mushrooms": "hongos", "musshrooms": "hongos",
    "precursor chemicals": "precursores químicos",
    "precursor chemicals (hydrochloric acid)": "precursores químicos (ácido clorhídrico)",
    "precursor: cyclohexanone": "precursor: ciclohexanona", "small arms": "armas pequeñas",
    "syntheric drugs mdma": "drogas sintéticas MDMA", "synthetic drug": "droga sintética",
    "synthetic drug precursors": "precursores de drogas sintéticas", "synthetic drugs": "drogas sintéticas",
    "synthetic drugs: ecstasy/lsd/k2": "drogas sintéticas: éxtasis/LSD/K2",
    "timber: cocobolo/chilamate": "madera: cocobolo/chilamate", "weapons and ammunition": "armas y munición",
    "wild life: glass frogs": "fauna silvestre: ranas de cristal", "lsd": "LSD", "mdma": "MDMA",
    // actors
    "albanian national": "ciudadano albanés", "bolivian national": "ciudadano boliviano",
    "bolivian nationals": "ciudadanos bolivianos", "bolivian police officers": "policías bolivianos",
    "carabineros of the quillagua/maría elena units": "Carabineros de las unidades de Quillagua/María Elena",
    "chilean national": "ciudadano chileno", "chilean nationals": "ciudadanos chilenos",
    "chinese nationals": "ciudadanos chinos", "colombian national": "ciudadano colombiano",
    "colombian nationals": "ciudadanos colombianos",
    "colombian nationals (ex-members of colombia’s army)": "ciudadanos colombianos (exmiembros del Ejército de Colombia)",
    "dominican nationals": "ciudadanos dominicanos", "ecuadorian criminal organization": "organización criminal ecuatoriana",
    "ecuadorian national": "ciudadano ecuatoriano", "ecuadorian nationals": "ciudadanos ecuatorianos",
    "haitian nationals": "ciudadanos haitianos",
    "los gallegos\" (cell of tren de aragua)": "Los Gallegos\" (célula del Tren de Aragua)",
    "mexican nationals (link to cartel jalisco nueva generación (cjng))": "ciudadanos mexicanos (vinculados al Cártel Jalisco Nueva Generación (CJNG))",
    "mexican organisation": "organización mexicana", "peruvian national": "ciudadano peruano",
    "peruvian nationals": "ciudadanos peruanos", "venezuelan national": "ciudadano venezolano",
    "venezuelan nationals": "ciudadanos venezolanos", "colombian drug cartels": "cárteles colombianos de la droga",
    "colombian organization": "organización colombiana", "costa rican nationals": "ciudadanos costarricenses",
    "criminal gang of colombians": "banda criminal de colombianos",
    "five crew: four costa ricans and one ecuadorian": "cinco tripulantes: cuatro costarricenses y un ecuatoriano",
    "honduran nationals": "ciudadanos hondureños", "los gallegos cell of the tren de aragua": "célula Los Gallegos del Tren de Aragua",
    "mexican nationals": "ciudadanos mexicanos", "nicaraguan nationals": "ciudadanos nicaragüenses",
    "organization based in tarapacá + biobío": "organización con base en Tarapacá + Biobío",
    "organization led by ramón luis pizarro tapia": "organización liderada por Ramón Luis Pizarro Tapia",
    "south caribbean cartel": "Cártel del Caribe Sur", "south carribean cartel": "Cártel del Caribe Sur",
    "us nationals": "ciudadanos estadounidenses",
    // administrative units (maps 4 and 5)
    "department": "Departamento", "canton": "Cantón", "region": "Región"
  };

  // Country names on the basemap and in the data
  const PLACES = {
      "Afghanistan": "Afganistán",
      "Algeria": "Argelia",
      "American Samoa": "Samoa Americana",
      "Anguilla": "Anguila",
      "Antarctica": "Antártida",
      "Azerbaijan": "Azerbaiyán",
      "Bahrain": "Baréin",
      "Bangladesh": "Bangladés",
      "Belarus": "Bielorrusia",
      "Belgium": "Bélgica",
      "Belize": "Belice",
      "Benin": "Benín",
      "Bermuda": "Bermudas",
      "Bhutan": "Bután",
      "Botswana": "Botsuana",
      "Brazil": "Brasil",
      "Brunei": "Brunéi",
      "Cambodia": "Camboya",
      "Cameroon": "Camerún",
      "Canada": "Canadá",
      "Comoros": "Comoras",
      "Croatia": "Croacia",
      "Curaçao": "Curazao",
      "Cyprus": "Chipre",
      "Czechia": "Chequia",
      "Côte d'Ivoire": "Costa de Marfil",
      "Denmark": "Dinamarca",
      "Djibouti": "Yibuti",
      "Egypt": "Egipto",
      "Ethiopia": "Etiopía",
      "Fiji": "Fiyi",
      "Finland": "Finlandia",
      "France": "Francia",
      "Gabon": "Gabón",
      "Germany": "Alemania",
      "Greece": "Grecia",
      "Greenland": "Groenlandia",
      "Grenada": "Granada",
      "Guernsey": "Guernesey",
      "Guinea-Bissau": "Guinea-Bisáu",
      "Haiti": "Haití",
      "Hungary": "Hungría",
      "Iceland": "Islandia",
      "Iran": "Irán",
      "Iraq": "Irak",
      "Ireland": "Irlanda",
      "Isle of Man": "Isla de Man",
      "Italy": "Italia",
      "Japan": "Japón",
      "Jordan": "Jordania",
      "Kazakhstan": "Kazajistán",
      "Kenya": "Kenia",
      "Kyrgyzstan": "Kirguistán",
      "Latvia": "Letonia",
      "Lebanon": "Líbano",
      "Lesotho": "Lesoto",
      "Libya": "Libia",
      "Lithuania": "Lituania",
      "Luxembourg": "Luxemburgo",
      "Malawi": "Malaui",
      "Malaysia": "Malasia",
      "Maldives": "Maldivas",
      "Mauritius": "Mauricio",
      "Mexico": "México",
      "Moldova": "Moldavia",
      "Monaco": "Mónaco",
      "Morocco": "Marruecos",
      "Netherlands": "Países Bajos",
      "New Caledonia": "Nueva Caledonia",
      "New Zealand": "Nueva Zelanda",
      "Niger": "Níger",
      "Norfolk Island": "Isla Norfolk",
      "North Korea": "Corea del Norte",
      "North Macedonia": "Macedonia del Norte",
      "Norway": "Noruega",
      "Oman": "Omán",
      "Pakistan": "Pakistán",
      "Palau": "Palaos",
      "Palestine": "Palestina",
      "Panama": "Panamá",
      "Papua New Guinea": "Papúa Nueva Guinea",
      "Peru": "Perú",
      "Philippines": "Filipinas",
      "Poland": "Polonia",
      "Qatar": "Catar",
      "Romania": "Rumania",
      "Russia": "Rusia",
      "Rwanda": "Ruanda",
      "Saint Helena": "Santa Elena",
      "Saint Lucia": "Santa Lucía",
      "Saudi Arabia": "Arabia Saudita",
      "Sierra Leone": "Sierra Leona",
      "Singapore": "Singapur",
      "Slovakia": "Eslovaquia",
      "Slovenia": "Eslovenia",
      "South Africa": "Sudáfrica",
      "South Korea": "Corea del Sur",
      "Spain": "España",
      "Sudan": "Sudán",
      "Suriname": "Surinam",
      "Sweden": "Suecia",
      "Switzerland": "Suiza",
      "Syria": "Siria",
      "São Tomé and Principe": "Santo Tomé y Príncipe",
      "Taiwan": "Taiwán",
      "Tajikistan": "Tayikistán",
      "Thailand": "Tailandia",
      "Trinidad and Tobago": "Trinidad y Tobago",
      "Tunisia": "Túnez",
      "Turkmenistan": "Turkmenistán",
      "Ukraine": "Ucrania",
      "United Arab Emirates": "Emiratos Árabes Unidos",
      "United Kingdom": "Reino Unido",
      "United States of America": "Estados Unidos",
      "Uzbekistan": "Uzbekistán",
      "Vatican": "Vaticano",
      "Zimbabwe": "Zimbabue",
      "eSwatini": "Esuatini",
      "Antigua and Barb.": "Antigua y Barb.",
      "Ashmore and Cartier Is.": "Is. Ashmore y Cartier",
      "Bosnia and Herz.": "Bosnia y Herz.",
      "Br. Indian Ocean Ter.": "Terr. Brit. del Océano Índico",
      "British Virgin Is.": "Is. Vírgenes Brit.",
      "Cayman Is.": "Is. Caimán",
      "Central African Rep.": "Rep. Centroafricana",
      "Cook Is.": "Is. Cook",
      "Dem. Rep. Congo": "Rep. Dem. del Congo",
      "Dominican Rep.": "Rep. Dominicana",
      "Eq. Guinea": "Guinea Ecuatorial",
      "Faeroe Is.": "Is. Feroe",
      "Falkland Is.": "Is. Malvinas",
      "Fr. Polynesia": "Polinesia Fr.",
      "Fr. S. Antarctic Lands": "Tierras Australes Fr.",
      "Heard I. and McDonald Is.": "Is. Heard y McDonald",
      "Indian Ocean Ter.": "Terr. del Océano Índico",
      "Marshall Is.": "Is. Marshall",
      "N. Cyprus": "Chipre del Norte",
      "N. Mariana Is.": "Is. Marianas del Norte",
      "Pitcairn Is.": "Is. Pitcairn",
      "S. Geo. and the Is.": "Georgia del Sur e Is.",
      "S. Sudan": "Sudán del Sur",
      "Siachen Glacier": "Glaciar de Siachen",
      "Solomon Is.": "Is. Salomón",
      "Somaliland": "Somalilandia",
      "St-Barthélemy": "San Bartolomé",
      "St-Martin": "San Martín",
      "St. Kitts and Nevis": "San Cristóbal y Nieves",
      "St. Pierre and Miquelon": "San Pedro y Miquelón",
      "St. Vin. and Gren.": "San Vicente y Gran.",
      "Turkey": "Turquía",
      "Turks and Caicos Is.": "Is. Turcas y Caicos",
      "U.S. Virgin Is.": "Is. Vírgenes EE. UU.",
      "W. Sahara": "Sáhara Occ.",
      "Wallis and Futuna Is.": "Is. Wallis y Futuna",
      "United States": "Estados Unidos",
      "The Netherlands": "Países Bajos",
      "the Netherlands": "Países Bajos",
      "Dominican Republic": "República Dominicana",
      "Republic of Guatemala": "República de Guatemala",
      "Southeast Asia": "Sudeste Asiático"
  };

  // Oceans and seas on the basemap
  const SEAS = {
    "Adriatic Sea": "Mar Adriático", "Aegean Sea": "Mar Egeo", "Amundsen Gulf": "Golfo de Amundsen",
    "Amundsen Sea": "Mar de Amundsen", "Andaman Sea": "Mar de Andamán", "Arabian Sea": "Mar Arábigo",
    "Arafura Sea": "Mar de Arafura", "Arctic Ocean": "Océano Ártico", "Atlantic Ocean": "Océano Atlántico",
    "Baffin Bay": "Bahía de Baffin", "Balearic Sea": "Mar Balear", "Baltic Sea": "Mar Báltico",
    "Banda Sea": "Mar de Banda", "Barents Sea": "Mar de Barents", "Bay of Bengal": "Golfo de Bengala",
    "Bay of Biscay": "Golfo de Vizcaya", "Bay of Campeche": "Bahía de Campeche", "Bay of Fundy": "Bahía de Fundy",
    "Bay of Plenty": "Bahía de Plenty", "Beaufort Sea": "Mar de Beaufort", "Bellingshausen Sea": "Mar de Bellingshausen",
    "Bering Sea": "Mar de Bering", "Bismarck Sea": "Mar de Bismarck", "Black Sea": "Mar Negro", "Bohai Sea": "Mar de Bohai",
    "Bristol Bay": "Bahía de Bristol", "Bristol Channel": "Canal de Bristol", "Caribbean Sea": "Mar Caribe",
    "Caspian Sea": "Mar Caspio", "Celebes Sea": "Mar de Célebes", "Ceram Sea": "Mar de Ceram",
    "Chesapeake Bay": "Bahía de Chesapeake", "Chukchi Sea": "Mar de Chukchi", "Coral Sea": "Mar del Coral",
    "Davis Strait": "Estrecho de Davis", "Drake Passage": "Pasaje de Drake", "East China Sea": "Mar de China Oriental",
    "English Channel": "Canal de la Mancha", "Florida Strait": "Estrecho de Florida",
    "Great Australian Bight": "Gran Bahía Australiana", "Greenland Sea": "Mar de Groenlandia",
    "Gulf of Aden": "Golfo de Adén", "Gulf of Alaska": "Golfo de Alaska", "Gulf of Bothnia": "Golfo de Botnia",
    "Gulf of California": "Golfo de California", "Gulf of Carpentaria": "Golfo de Carpentaria",
    "Gulf of Finland": "Golfo de Finlandia", "Gulf of Guinea": "Golfo de Guinea", "Gulf of Honduras": "Golfo de Honduras",
    "Gulf of Kutch": "Golfo de Kutch", "Gulf of Lion": "Golfo de León", "Gulf of Maine": "Golfo de Maine",
    "Gulf of Mannar": "Golfo de Mannar", "Gulf of Mexico": "Golfo de México", "Gulf of Oman": "Golfo de Omán",
    "Gulf of Panama": "Golfo de Panamá", "Gulf of Saint Lawrence": "Golfo de San Lorenzo",
    "Gulf of Thailand": "Golfo de Tailandia", "Gulf of Tonkin": "Golfo de Tonkín", "Hudson Bay": "Bahía de Hudson",
    "Hudson Strait": "Estrecho de Hudson", "Indian Ocean": "Océano Índico", "Ionian Sea": "Mar Jónico",
    "Irish Sea": "Mar de Irlanda", "James Bay": "Bahía James", "Java Sea": "Mar de Java", "Kara Sea": "Mar de Kara",
    "Korea Strait": "Estrecho de Corea", "Labrador Sea": "Mar de Labrador", "Laccadive Sea": "Mar de Laquedivas",
    "Laptev Sea": "Mar de Láptev", "Luzon Strait": "Estrecho de Luzón", "Makassar Strait": "Estrecho de Makassar",
    "Mediterranean Sea": "Mar Mediterráneo", "Melville Bay": "Bahía de Melville", "Molucca Sea": "Mar de Molucas",
    "Mozambique Channel": "Canal de Mozambique", "North Sea": "Mar del Norte", "Northwest Passage": "Paso del Noroeste",
    "Norwegian Sea": "Mar de Noruega", "Pacific Ocean": "Océano Pacífico", "Persian Gulf": "Golfo Pérsico",
    "Philippine Sea": "Mar de Filipinas", "Red Sea": "Mar Rojo", "Ross Sea": "Mar de Ross",
    "San Jorge Gulf": "Golfo San Jorge", "Sargasso Sea": "Mar de los Sargazos", "Scotia Sea": "Mar del Scotia",
    "Sea of Japan": "Mar de Japón", "Sea of Okhotsk": "Mar de Ojotsk", "Sea of the Hebrides": "Mar de las Hébridas",
    "Seto Inland Sea": "Mar Interior de Seto", "Shelikhov Gulf": "Golfo de Shélijov",
    "Singapore Strait": "Estrecho de Singapur", "Solomon Sea": "Mar de Salomón", "South China Sea": "Mar de China Meridional",
    "Southern Ocean": "Océano Austral", "Strait of Gibraltar": "Estrecho de Gibraltar",
    "Strait of Malacca": "Estrecho de Malaca", "Sulu Sea": "Mar de Joló", "Taiwan Strait": "Estrecho de Taiwán",
    "Tasman Sea": "Mar de Tasmania", "Timor Sea": "Mar de Timor", "Tyrrhenian Sea": "Mar Tirreno",
    "Ungava Bay": "Bahía de Ungava", "Viscount Melville Sound": "Estrecho del Vizconde Melville",
    "Weddell Sea": "Mar de Weddell", "White Sea": "Mar Blanco", "Yellow Sea": "Mar Amarillo"
  };

  // Main cities whose usual Spanish name differs
  const CITIES = {
    "Bogota": "Bogotá", "Mexico City": "Ciudad de México", "Havana": "La Habana", "Washington,  D.C.": "Washington D. C.",
    "New York": "Nueva York", "New Orleans": "Nueva Orleans", "London": "Londres", "Paris": "París",
    "Lisbon": "Lisboa", "Rome": "Roma", "Berlin": "Berlín", "Moscow": "Moscú", "Geneva": "Ginebra",
    "Vienna": "Viena", "Warsaw": "Varsovia", "Athens": "Atenas", "Bucharest": "Bucarest", "Stockholm": "Estocolmo",
    "København": "Copenhague", "Cape Town": "Ciudad del Cabo", "Cairo": "El Cairo", "Algiers": "Argel",
    "Beijing": "Pekín", "Tokyo": "Tokio", "Seoul": "Seúl", "Singapore": "Singapur", "Tehran": "Teherán",
    "Riyadh": "Riad", "Baghdad": "Bagdad", "Istanbul": "Estambul", "Ankara": "Ankara", "Jerusalem": "Jerusalén",
    "Makkah": "La Meca", "Kyiv": "Kiev", "New Delhi": "Nueva Delhi", "Philadelphia": "Filadelfia",
    "Montréal": "Montreal", "Québec": "Quebec", "St.  Petersburg": "San Petersburgo"
  };

  const lookup = (dict, s) => dict[s] || dict[s.toLowerCase()];

  // One cell: the whole value if known; otherwise each part between ; and , on its own
  function value(v) {
    if (v === "" || v == null) return "–";
    const s = String(v).trim();
    const whole = lookup(VALUES, s) || PLACES[s];
    if (whole) return whole;
    return s.split(/(\s*[;,]\s*)/).map(part => lookup(VALUES, part) || PLACES[part] || part).join("");
  }
  const place = s => (s == null ? "?" : value(s));

  // Replaces infoHtml() from shared/js/info.js (flowInfo, locationInfo and seizureInfo call it)
  window.infoHtml = function (title, p, skip = []) {
    if (title.startsWith("Seizure: ")) title = "Incautación: " + place(title.slice(9));
    else if (title.includes(" &rarr; ")) title = title.split(" &rarr; ").map(place).join(" &rarr; ");
    else title = place(title);
    const rows = Object.keys(p)
      .filter(k => !k.startsWith("_") && !skip.includes(k) && k !== "angle")
      .map(k => `<div><span class="label">${COLUMNS[k.toLowerCase()] || titleCase(k)}:</span> ${value(p[k])}</div>`);
    return `<b>${title}</b>` + rows.join("");
  };
  window.GEODIF_VALUE = value;   // used by js/oas.js for the unit names

  // ------------------------------------------------------------------
  // III. Basemap names: country, sea and city labels read their Spanish name
  //      from the dictionaries above (Natural Earth only has English names)
  // ------------------------------------------------------------------
  const nameIn = dict => ["match", ["get", "name"], ...Object.entries(dict).flat(), ["get", "name"]];
  const LABEL_LAYERS = { "country-labels": PLACES, "sea-labels": SEAS, "city-labels": CITIES };
  function spanishLabels(map) {
    Object.entries(LABEL_LAYERS).forEach(([id, dict]) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, "text-field", nameIn(dict));
    });
  }
  if (window.maplibregl) {
    const setStyle = maplibregl.Map.prototype.setStyle;
    maplibregl.Map.prototype.setStyle = function (...args) {
      this.once("load", () => spanishLabels(this));
      return setStyle.apply(this, args);
    };
  }
})();
