# GeoDIF presentations

Interactive maps for talks, built from the GeoDIF dataset
(Global Security Programme, Pembroke College, University of Oxford).
Built with MapLibre GL JS (open source), served by GitHub Pages.

```
index.html               list of presentations (one card each)
shared/                  used by every presentation: basemap, UCDP conflict tiles, fonts, logos, MapLibre
2026-12-GeoDIF/          GeoDIF: Costa Rica, Colombia and Somalia (December 2026)
    index.html           the page (cover, the two maps, authors)
    cover.jpeg           cover photo (Somalia)
    data/                connections_unique.geojson and locations.geojson: the three countries together,
                         each feature tagged with "_country"; outline.geojson = the three countries' borders
    map1/                Global Connections (globe)
    map2/                Types of Illicit Flows (with UCDP conflict)
2026-12-OAS/             GeoDIF for the OAS: Colombia, Costa Rica and Chile (December 2026)
    index.html           same layout as the GeoDIF_LAC country pages (cover, five maps, sources, authors); CAF logos only
    cover.jpeg           cover photo (Chile)
    data/                made from the three country folders of GeoDIF_LAC by scripts/make_oas_data.py:
                         connections_unique, locations ("_loc": hub / single-flow site), seizures, and
                         admin.geojson (Colombia departments, Costa Rica cantons, Chile regions, with each
                         country's own poverty and security values and classes 0-4 in pov_c / sec_c);
                         every feature tagged with "_country". outline.geojson = the three countries' borders
    js/oas.js            maps 3-5: the countries, their indicators and class limits, the country buttons
    scripts/             make_oas_data.py: rebuilds data/ (except outline) if the GeoDIF_LAC data change
    map1/                Global Connections (globe)
    map2/                Types of Illicit Flows (with UCDP conflict)
    map3/                Seizures
    map4/                Socioeconomic and Security Correlates (swipe: poverty | security)
    map5/                Integrated Data Map
2026-12-GeoDIF-LAC/       GeoDIF for Latin America and the Caribbean: Colombia, Costa Rica, Chile and Jamaica (December 2026)
    index.html           same layout as 2026-12-OAS (cover, five maps, sources, authors); CAF logos only
    cover.jpeg           cover photo (Jamaica, black and white)
    data/                made from the four country folders of GeoDIF_LAC by scripts/make_lac_data.py, as in
                         2026-12-OAS (admin.geojson adds Jamaica's parishes; outline.geojson = the OAS outline
                         + Jamaica from Natural Earth 1:50m)
    js/countries.js      maps 3-5: the four countries, their indicators and class limits, the country buttons
                         (2026-12-OAS/js/oas.js with Jamaica added)
    js/flow-highlight.js white glow on the flow under the mouse (maps 2-5)
    scripts/             make_lac_data.py: rebuilds data/ if the GeoDIF_LAC data change
    map1/ … map5/        the same five maps as 2026-12-OAS
2026-12-GeoDIF-XCEPT/     GeoDIF for XCEPT: Somalia, Colombia and Myanmar (December 2026)
    index.html           same layout as 2026-12-GeoDIF (cover, the two maps, authors); XCEPT logos only
    cover.jpeg           cover photo (Myanmar, black and white, from GeoDIF_XCEPT)
    data/                made from the three country folders of GeoDIF_XCEPT by scripts/make_xcept_data.py:
                         connections_unique, locations and outline (one border per country), every feature
                         tagged with "_country". Colombia = the XCEPT Colombia data, not the CAF one
    js/flow-highlight.js white glow on the flow under the mouse (map 2), as in 2026-12-GeoDIF-LAC
    scripts/             make_xcept_data.py: rebuilds data/ if the GeoDIF_XCEPT data change
    map1/                Global Connections (globe)
    map2/                Types of Illicit Flows (with UCDP conflict)
```

The data in `2026-12-GeoDIF/data/` are copies of the country files in the GeoDIF_ (Costa Rica, Colombia)
and GeoDIF_XCEPT (Somalia) repositories. If those change, copy them again.
Each flow also carries "_level" (national / subnational) for the legend switch in map 2: taken from
those repositories for Colombia and Somalia (Somalia: national = both ends at country level); for Costa Rica, national = both ends at country level
("From/To Geographic Level" both "country"), as in GeoDIF_.

Address: `global-security-programme.github.io/GeoDIF_Slides/<presentation>/`
