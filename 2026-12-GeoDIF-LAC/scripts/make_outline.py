"""
Builds the detailed country outlines that the globe maps (map1) draw in white,
for the three presentations:

    python make_outline.py  <admin.geojson>  <out outline.geojson>  "Colombia,Costa Rica,Chile"

Each country's admin units (Colombia departments, Costa Rica cantons, Chile regions,
Jamaica parishes; from 2026-12-GeoDIF-LAC/data/admin.geojson) are dissolved into one
shape, so the outline is as detailed as those boundaries and matches the
OpenStreetMap basemap at every zoom (Natural Earth 1:50m was too rough when zoomed in).

Somalia has no admin file in this repo: add "Somalia" to the list and give the
Natural Earth 1:10m countries file from the world-atlas npm package as a 4th argument
(npm pack world-atlas@2, then package/countries-10m.json).

Needs: pip install shapely
"""
import json, sys
from shapely.geometry import shape, mapping, Polygon, MultiPolygon
from shapely.ops import unary_union

admin = json.load(open(sys.argv[1], encoding="utf-8"))
OUT, COUNTRIES = sys.argv[2], sys.argv[3].split(",")
WORLD_10M = sys.argv[4] if len(sys.argv) > 4 else None


def clean(geom):
    # outer rings only (drops slivers between units), no specks under ~1 km2, ~50 m simplification
    polys = geom.geoms if isinstance(geom, MultiPolygon) else [geom]
    polys = [Polygon(p.exterior) for p in polys if p.area > 1e-4]
    g = MultiPolygon(polys).simplify(0.0005, preserve_topology=True)
    return g if isinstance(g, MultiPolygon) else MultiPolygon([g])


def from_world_atlas(name):
    # decode one country from the world-atlas TopoJSON (Natural Earth 1:10m)
    topo = json.load(open(WORLD_10M, encoding="utf-8"))
    sx, sy = topo["transform"]["scale"]
    tx, ty = topo["transform"]["translate"]

    def arc(i):
        x = y = 0
        pts = []
        for dx, dy in topo["arcs"][i if i >= 0 else ~i]:
            x += dx
            y += dy
            pts.append((x * sx + tx, y * sy + ty))
        return pts if i >= 0 else pts[::-1]

    def ring(ids):
        pts = []
        for i in ids:
            pts += arc(i)[1 if pts else 0:]
        return pts

    g = [o for o in topo["objects"]["countries"]["geometries"] if o["properties"]["name"] == name][0]
    polys = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]
    return MultiPolygon([Polygon(ring(p[0])) for p in polys])


def rounded(x, nd=5):  # 5 decimals = about 1 m
    return [rounded(v, nd) for v in x] if isinstance(x, (list, tuple)) else round(x, nd)


feats = []
for c in COUNTRIES:
    units = [shape(f["geometry"]).buffer(0) for f in admin["features"] if f["properties"]["_country"] == c]
    if units:
        # a tiny buffer in and out closes the hairline gaps between neighbouring units
        geom = unary_union([u.buffer(0.0003) for u in units]).buffer(-0.0003)
    else:
        geom = from_world_atlas(c)
    geom = clean(geom)
    print(f"{c}: {len(geom.geoms)} parts, {sum(len(p.exterior.coords) for p in geom.geoms)} points")
    g = mapping(geom)
    feats.append({"type": "Feature", "properties": {"_country": c},
                  "geometry": {"type": g["type"], "coordinates": rounded(g["coordinates"])}})

with open(OUT, "w", encoding="utf-8") as fh:
    json.dump({"type": "FeatureCollection", "features": feats}, fh, separators=(",", ":"))
print(OUT)
