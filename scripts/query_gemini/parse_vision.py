#!/usr/bin/env python3
import json, re, sys

doc = json.load(sys.stdin)
# print(doc)
resp = (doc.get("responses") or [{}])[0]
text = (((resp.get("fullTextAnnotation") or {}).get("text")) or "") or ""

# Sizes
systems = r"(EU|UK|US|INT|FR|IT|CN|JP)"
alpha = r"(XXXS|XXS|XS|S|M|L|XL|XXL|XXXL|[1-4]X)"
numeric = r"(?:\d{1,3}(?:/\d{1,3}[A-Z]?)?)"

p_sys = re.compile(rf"\b{systems}\s+({alpha}|{numeric})\b", re.I)
p_lbl = re.compile(
    rf"\b(?:SIZE|TALLA|TAMANHO|TAGLIA)\s*[:=]?\s*({alpha}|\d{{1,3}})\b", re.I
)

sizes = []
for m in p_sys.finditer(text):
    sys_, val = m.group(1).upper(), m.group(2).upper()
    sizes.append(f"{sys_} {val}")
for m in p_lbl.finditer(text):
    val = m.group(1).upper()
    sizes.append(f"INT {val}")

# Dedupe, keep order
seen = set()
sizes_unique = []
for s in sizes:
    if s not in seen:
        seen.add(s)
        sizes_unique.append(s)

# Brand: prefer Vision logos
logos = resp.get("logoAnnotations") or []
brand = logos[0]["description"] if logos else None

# Fallback heuristic from text
if not brand:
    stop = {
        "SIZE",
        "TALLA",
        "TAMANHO",
        "TAGLIA",
        "MADE",
        "IN",
        "COTTON",
        "POLYESTER",
        "ELASTANE",
        "WASH",
        "DRY",
        "DO",
        "NOT",
        "BLEACH",
        "IRON",
        "EU",
        "UK",
        "US",
        "FR",
        "IT",
        "CN",
        "INT",
        "CHINA",
        "BANGLADESH",
        "VIETNAM",
        "TURKEY",
    }
    tokens = re.findall(r"[A-Za-z][A-Za-z\-]{2,}", text)
    tokens = [t.upper() for t in tokens if t.upper() not in stop]
    brand = max(tokens, key=len).title() if tokens else None

print(json.dumps({"sizes": sizes_unique, "brand": brand}, ensure_ascii=False))
