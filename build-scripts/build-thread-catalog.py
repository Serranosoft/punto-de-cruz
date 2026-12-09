"""Build the offline thread conversion catalog from the cited source charts.

Inputs are intentionally kept in tmp/ (not committed). See
src/data/thread-conversions-sources.md for download URLs and licenses.
Requires PyMuPDF: python -m pip install pymupdf
"""

import json
import csv
import re
from collections import defaultdict
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[1]


def code(value):
    value = str(value).strip().upper()
    return value if value and value not in {"-", "N/A", "NONE"} else None


rows = {}
for source in json.loads((ROOT / "tmp/convertfloss-source.json").read_text(encoding="utf-8")):
    dmc = code(source["dmc"])
    if dmc == "WHITE":
        dmc = "BLANC"
    if not dmc:
        continue
    rows[dmc] = {
        "dmc": dmc,
        "name": source["name"].strip().title(),
        "hex": source["hexa"].upper(),
        "anchor": [], "madeira": [], "cosmo": [],
    }
    anchor = code(source.get("anchor"))
    if anchor:
        rows[dmc]["anchor"].append(anchor)


def add(dmc, brand, target, flagged=False):
    if not dmc or not target:
        return
    row = rows.setdefault(dmc, {
        "dmc": dmc, "name": "", "hex": None,
        "anchor": [], "madeira": [], "cosmo": [],
    })
    if brand == "cosmo":
        entry = {"code": target, "caution": flagged}
    else:
        entry = target
    if entry not in row[brand]:
        row[brand].append(entry)


# Madeira page 2: repeated three-column groups (Madeira, Anchor, DMC).
page = pymupdf.open(ROOT / "tmp/madeira-colour-card.pdf")[1]
pixmap = page.get_pixmap(matrix=pymupdf.Matrix(1, 1), alpha=False)
blocks = [(x, y, text.strip()) for x, y, _, _, text, *_ in page.get_text("blocks")
          if text.strip() and y < 444]
madeira_count = 0
brand_colors = {"Madeira": {}, "Cosmo": {}}
for x, y, madeira in blocks:
    if not re.fullmatch(r"\d{4}", madeira):
        continue
    dmc_blocks = [text for other_x, other_y, text in blocks
                  if 31 < other_x - x < 36 and abs(other_y - y) < 1]
    if len(dmc_blocks) != 1:
        continue
    dmc = code(dmc_blocks[0])
    if dmc:
        add(dmc, "madeira", madeira)
        madeira_count += 1
        offset = (round(y + 3) * pixmap.width + round(x - 28)) * pixmap.n
        red, green, blue = pixmap.samples[offset:offset + 3]
        brand_colors["Madeira"][madeira] = f"#{red:02X}{green:02X}{blue:02X}"


document = pymupdf.open(ROOT / "tmp/cosmo-dmc-chart.pdf")
first = document[0].get_text().splitlines()[18:-1]
second = document[1].get_text().splitlines()
second = second[:next(i for i, line in enumerate(second) if line.startswith("＊"))]
tokens = first + second
assert len(tokens) % 2 == 0, len(tokens)
for dmc, cosmo in zip(tokens[::2], tokens[1::2]):
    flagged = cosmo.startswith("☆")
    add(code(dmc), "cosmo", code(cosmo.lstrip("☆")), flagged)

with (ROOT / "tmp/cosmo-rgb-source.csv").open(encoding="utf-8-sig", newline="") as source:
    for row in csv.DictReader(source):
        cosmo = code(row["Cosmo_Floss_#"])
        hex_value = row["RGB_Hex"].strip().upper()
        if cosmo and re.fullmatch(r"#[0-9A-F]{6}", hex_value):
            brand_colors["Cosmo"][cosmo] = hex_value


output = sorted(rows.values(), key=lambda row: (not row["dmc"].isdigit(),
                                                 int(row["dmc"]) if row["dmc"].isdigit() else row["dmc"]))
assert len(output) >= 489, len(output)
assert madeira_count >= 300, madeira_count
assert len(tokens) >= 800, len(tokens)
assert len(brand_colors["Cosmo"]) >= 450, len(brand_colors["Cosmo"])
assert rows["310"]["anchor"] == ["403"]
assert rows["B5200"]["anchor"] == ["1"]
assert any(entry["code"] == "600" for entry in rows["310"]["cosmo"])
assert "2400" in rows["310"]["madeira"]
target = ROOT / "src/data/thread-conversions.json"
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
(ROOT / "src/data/thread-brand-colors.json").write_text(
    json.dumps(brand_colors, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"Wrote {len(output)} DMC rows; {madeira_count} Madeira and {len(tokens)//2} Cosmo chart pairs; "
      f"{len(brand_colors['Cosmo'])} Cosmo color samples")
