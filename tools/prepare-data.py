"""Rebuild the frozen game observations from two official data downloads.

Usage: python3 tools/prepare-data.py /path/to/14100023.zip /path/to/boc.json
For the G-SIB case, use 14100022.zip and the newer Valet file, followed by --case.
No network access needed. See docs/MODEL.md for collection URLs and definitions.
"""
import csv
import io
import json
import sys
import zipfile
from pathlib import Path

AREAS = {
    "bc": ["British Columbia"],
    "ab": ["Alberta"],
    "mb": ["Saskatchewan", "Manitoba"],
    "on": ["Ontario"],
    "qc": ["Quebec"],
    "at": ["New Brunswick", "Prince Edward Island", "Nova Scotia", "Newfoundland and Labrador"],
}
GROUPS = {
    "resources": ["Agriculture", "Forestry, fishing, mining, quarrying, oil and gas", "Utilities"],
    "building": ["Construction"],
    "industry": ["Manufacturing"],
    "trade": ["Wholesale and retail trade"],
    "transport": ["Transportation and warehousing"],
    "finance": ["Finance, insurance, real estate, rental and leasing"],
    "business": ["Professional, scientific and technical services", "Business, building and other support services"],
    "services": ["Health care and social assistance", "Educational services", "Public administration"],
    "consumer": ["Information, culture and recreation", "Accommodation and food services", "Other services (except public administration)"],
}
case = '--case' in sys.argv[3:]
years = ("2025-11", "2026-11") if case else ("2022", "2023")
OBS = {}
with zipfile.ZipFile(sys.argv[1]) as archive:
    src = archive.open("14100022.csv" if case else "14100023.csv")
    def selected():
        yield next(src).decode('utf-8-sig')
        prefixes = tuple(('"' + yr + '"').encode() for yr in years)
        for data in src:
            if data.startswith(prefixes):
                yield data.decode('utf-8')
    raw = csv.DictReader(selected())
    for row in raw:
        if row["REF_DATE"] not in years or row["Gender"] != "Total - Gender":
            continue
        if row["Age group"] != "15 years and over" or row["Labour force characteristics"] != "Employment":
            continue
        assert row["SCALAR_FACTOR"] == "thousands"
        sector = row["North American Industry Classification System (NAICS)"].split(" [")[0]
        if row["VALUE"] and row["STATUS"] != "x":
            key = (row["REF_DATE"], row["GEO"], sector)
            assert key not in OBS
            OBS[key] = round(float(row["VALUE"]) * 1000)

result = {}
for area, provinces in AREAS.items():
    def pair(sectors):
        return [sum(OBS[year, p, s] for p in provinces for s in sectors) for year in years]
    result[area] = {"all": pair(["Total, all industries"]), **{s: pair(names) for s, names in GROUPS.items()}}
    for j in range(2):
        delta = result[area]["all"][j] - sum(result[area][s][j] for s in GROUPS)
        assert abs(delta) <= 1000, (area, delta)

rates = {}
source = json.loads(Path(sys.argv[2]).read_text())
assert "Target for the overnight rate" in source["seriesDetail"]["V39079"]["label"]
if case:
    path = []
    for day in sorted(source["observations"], key=lambda row: row["d"]):
        rate = float(day["V39079"]["v"])
        if not path or rate != path[-1]["rate"]:
            path.append({"date": day["d"], "rate": rate})
        latest = {"date": day["d"], "rate": rate}
    assert latest["date"] == "2026-12-29" and latest["rate"] == 2.75, latest
    assert len(path) == 3, path
    out = {"employment": result, "changes": path, "latest": latest}
    target = Path(__file__).resolve().parents[1] / "src" / "observations.json"
    target.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
    print([(k, r["all"]) for k, r in result.items()], path, latest)
    sys.exit(0)
for day in sorted(source["observations"], key=lambda r: r["d"]):
    if day["d"][5:7] in ("03", "06", "09", "12") and day["d"][:4] in ("2023","2024","2025"):
        if day["d"] < "2023-12-01":
            continue
        rates[day["d"][:7]] = {"date": day["d"], "rate": float(day["V39079"]["v"])}
assert len(rates) == 9
out = {"employment": result, "policy": list(rates.values())}
target = Path(__file__).resolve().parents[1] / "src" / "history.json"
target.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
print([(k, r["all"]) for k,r in result.items()])
print(out["policy"])
