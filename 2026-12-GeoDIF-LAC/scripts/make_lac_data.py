"""
Builds the data files of the GeoDIF-LAC presentation (2026-12-GeoDIF-LAC/data/) from the
country files in the GeoDIF_LAC repository (Colombia, Costa Rica, Chile, Jamaica).
Same as 2026-12-OAS/scripts/make_oas_data.py, with Jamaica added.

    python make_lac_data.py  <path to GeoDIF_LAC>  <path to 2026-12-GeoDIF-LAC/data>

Every feature gets "_country". Also:
  locations.geojson   "_loc" = trafficking hub / single-flow site / insufficient geographical accuracy
                      (Chile's combined types, e.g. "trafficking hub; route location", count as a hub)
  admin.geojson       Colombia departments, Costa Rica cantons, Chile regions and Jamaica parishes
                      together, with name, unit, pov / sec (each country's own indicators) and
                      pov_c / sec_c (class 0-4, from the same class breaks as the country maps in GeoDIF_LAC)
  outline.geojson     the four countries' borders: copied from 2026-12-OAS/data/outline.geojson
                      (Colombia, Costa Rica, Chile) plus Jamaica from shared/basemap/world-countries-50m.geojson
                      (Natural Earth 1:50m). Made only if both files are found (see OUTLINE below).
"""
import json, sys, os

LAC, OUT = sys.argv[1], sys.argv[2]
FOLDERS = [("Colombia", "Colombia"), ("Costa Rica", "CostaRica"), ("Chile", "Chile"), ("Jamaica", "Jamaica")]

# Class breaks: copied from the map4 / map5 pages of each country in GeoDIF_LAC.
# A value at or above a break goes into the next class (as MapLibre's "step").
ADMIN = {
    "Colombia":   dict(file="departments.geojson", name="department", unit="Department",
                       pov="ipm", sec="security", pov_breaks=[0.039, 0.068, 0.135, 0.232], sec_breaks=[5.55, 6.30, 6.87, 7.70]),
    "Costa Rica": dict(file="cantons.geojson", name="canton", unit="Canton",
                       pov="ipm", sec="pub", pov_breaks=[0.03, 0.04, 0.06, 0.11], sec_breaks=[0.70, 0.82, 0.89, 0.95]),
    "Chile":      dict(file="regions.geojson", name="region", unit="Region",
                       pov="mpi", sec="security", pov_breaks=[8.70, 11.00, 13.42, 15.40], sec_breaks=[0.550, 0.606, 0.699, 0.751]),
    "Jamaica":    dict(file="regions.geojson", name="region", unit="Parish",
                       pov="mpi", sec="security", pov_breaks=[8.6, 11.2, 14.3, 17.8], sec_breaks=[20.7, 26.6, 31.3, 35.7]),
}

# Borders for map 1: the three OAS countries + Jamaica (paths relative to this script's presentation folder)
HERE = os.path.dirname(os.path.abspath(__file__))
OUTLINE = dict(oas=os.path.join(HERE, "..", "..", "2026-12-OAS", "data", "outline.geojson"),
               world=os.path.join(HERE, "..", "..", "shared", "basemap", "world-countries-50m.geojson"))

def load(country_folder, name):
    return json.load(open(os.path.join(LAC, country_folder, "data", name), encoding="utf-8"))["features"]

def rounded(coords, nd=4):
    # 4 decimals = about 10 m: plenty for these maps, and the file is much smaller
    if isinstance(coords[0], (int, float)):
        return [round(c, nd) for c in coords]
    return [rounded(c, nd) for c in coords]

def klass(v, breaks):
    return sum(v >= b for b in breaks)

def loc_type(t):
    t = (t or "").lower()
    if "trafficking hub" in t: return "trafficking hub"
    if "insufficient" in t:    return "insufficient geographical accuracy"
    return "single-flow site"

out = {"connections_unique": [], "locations": [], "seizures": [], "admin": []}
for country, folder in FOLDERS:
    for name in ["connections_unique", "locations", "seizures"]:
        for f in load(folder, name + ".geojson"):
            f["properties"]["_country"] = country
            if name == "locations":
                f["properties"]["_loc"] = loc_type(f["properties"].get("Location type"))
            out[name].append(f)
    a = ADMIN[country]
    for f in load(folder, a["file"]):
        p = f["properties"]
        f["properties"] = {
            "name": p[a["name"]], "unit": a["unit"], "_country": country,
            "pov": p[a["pov"]], "sec": p[a["sec"]],
            "pov_c": klass(p[a["pov"]], a["pov_breaks"]), "sec_c": klass(p[a["sec"]], a["sec_breaks"]),
        }
        f["geometry"]["coordinates"] = rounded(f["geometry"]["coordinates"])
        out["admin"].append(f)

if all(os.path.exists(p) for p in OUTLINE.values()):
    feats = json.load(open(OUTLINE["oas"], encoding="utf-8"))["features"]
    jam = [f for f in json.load(open(OUTLINE["world"], encoding="utf-8"))["features"] if f["properties"].get("iso_a3") == "JAM"]
    feats += [{"type": "Feature", "properties": {"_country": "Jamaica"}, "geometry": f["geometry"]} for f in jam]
    out["outline"] = feats

for name, feats in out.items():
    path = os.path.join(OUT, name + ".geojson")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump({"type": "FeatureCollection", "features": feats}, fh, ensure_ascii=False, separators=(",", ":"))
    print(path, len(feats))
