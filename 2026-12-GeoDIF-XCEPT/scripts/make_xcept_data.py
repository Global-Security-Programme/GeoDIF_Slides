"""
Builds the data files of the GeoDIF-XCEPT presentation (2026-12-GeoDIF-XCEPT/data/) from the
country files in the GeoDIF_XCEPT repository (Somalia, Colombia, Myanmar).
Same idea as 2026-12-GeoDIF-LAC/scripts/make_lac_data.py, for the XCEPT cases (maps 1 and 2 only).

    python make_xcept_data.py  <path to GeoDIF_XCEPT>  <path to 2026-12-GeoDIF-XCEPT/data>

Every feature gets "_country" (the legend's country switch). The rest is copied as it is:
  connections_unique.geojson   "_type" and "_level" (national / subnational) already made in GeoDIF_XCEPT
  locations.geojson            "_loc" (trafficking hub / single-flow site / insufficient geographical accuracy)
  outline.geojson              the three countries' borders, one feature per country (for map 1)
Note: Colombia here is the XCEPT Colombia dataset, not the CAF one in GeoDIF_LAC.
"""
import json, sys, os

XCEPT, OUT = sys.argv[1], sys.argv[2]
FOLDERS = [("Somalia", "Somalia"), ("Colombia", "Colombia"), ("Myanmar", "Myanmar")]

def load(country_folder, name):
    return json.load(open(os.path.join(XCEPT, country_folder, "data", name), encoding="utf-8"))["features"]

out = {"connections_unique": [], "locations": [], "outline": []}
for country, folder in FOLDERS:
    for name in out:
        for f in load(folder, name + ".geojson"):
            if name == "outline":
                f["properties"] = {"_country": country}
            else:
                f["properties"]["_country"] = country
            out[name].append(f)

os.makedirs(OUT, exist_ok=True)
for name, feats in out.items():
    path = os.path.join(OUT, name + ".geojson")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump({"type": "FeatureCollection", "features": feats}, fh, ensure_ascii=False, separators=(",", ":"))
    print(path, len(feats))
