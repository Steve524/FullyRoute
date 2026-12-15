import csv, json, sys
from pathlib import Path

V1 = Path(sys.arg[1])   #v1 src/imports folder
OUT = Path(__file__).parent / "csv"
OUT.mkdir(exist_ok=True)

def load(name):
    return json.loads((V1 / f"{name}.json").read_text(encoding="utf-8"))

def write(name, header, rows):
    with open(OUT /f"{name}.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)
    print(f"{name}.csv: {len(rows)} rows")


def prov(p):    #provenance obbject -> 4 columns
    return[p["source"], p.get("sourceRef"), p["verified"], p.get("notes")]

PROV_COLS  = ["source","source_ref", "verified", "notes"]

if __name__ == "__main__":
    buildings()