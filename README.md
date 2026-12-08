# GeoDIF presentations

Interactive maps for talks, built from the GeoDIF dataset
(Global Security Programme, Pembroke College, University of Oxford).
Built with MapLibre GL JS (open source), served by GitHub Pages.

```
index.html               list of presentations (one card each)
shared/                  used by every presentation: basemap, UCDP conflict grid, fonts, logos, MapLibre
2026-12-GeoDIF/          GeoDIF: Costa Rica, Colombia and Somalia (December 2026)
    index.html           the page (cover, the two maps, authors)
    cover.jpeg           cover photo (Somalia)
    data/                connections_unique.geojson and locations.geojson: the three countries together,
                         each feature tagged with "_country"; outline.geojson = the three countries' borders
    map1/                Global Connections (globe)
    map2/                Types of Illicit Flows (with UCDP conflict)
```

The data in `2026-12-GeoDIF/data/` are copies of the country files in the GeoDIF_ (Costa Rica, Colombia)
and GeoDIF_XCEPT (Somalia) repositories. If those change, copy them again.

Address: `global-security-programme.github.io/GeoDIF_Slides/<presentation>/`
