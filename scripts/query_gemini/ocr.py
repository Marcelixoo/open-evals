# import re
# from typing import List, Dict, Any
# from io import BytesIO
# import torch
# from fastapi import FastAPI, HTTPException
# from pydantic import BaseModel, HttpUrl
# from PIL import Image, ImageOps, ImageFilter
# from transformers import pipeline

# # -------------------------
# # Config / Model
# # -------------------------
# MODEL_ID = "microsoft/trocr-base-printed"  # or "microsoft/trocr-large-printed" for more accuracy
# DEVICE = 0 if torch.cuda.is_available() else -1
# OCR = pipeline(
#     "image-to-text",
#     model=MODEL_ID,
#     device=DEVICE,
#     generate_kwargs={
#         "num_beams": 16,
#         "max_new_tokens": 128,
#         "early_stopping": True,
#     },
# )


# # -------------------------
# # Pydantic I/O (Gemini-compatible)
# # -------------------------
# class ExtractRequest(BaseModel):
#     article_id: str
#     image_urls: List[HttpUrl]
#     prompt: str


# class ExtractResponse(BaseModel):
#     sizes: List[str]
#     brand: str | None = None
#     model_name: str


# # -------------------------
# # Image helpers
# # -------------------------
# def preprocess_for_label(img: Image.Image) -> Image.Image:
#     """Light preprocessing for clothing labels."""
#     # im = img.convert("L")
#     # im = ImageOps.autocontrast(im, cutoff=2)
#     # w, h = im.size
#     # if max(w, h) < 900:
#     #     scale = 900 / max(w, h)
#     #     im = im.resize((int(w * scale), int(h * scale)), Image.Resampling.BICUBIC)
#     # im = im.filter(ImageFilter.SHARPEN)
#     im = img.convert("RGB")
#     im = im.filter(ImageFilter.SHARPEN)
#     return im


# def merge_images_vertical(
#     images: List[Image.Image], pad: int = 10, bg=(255, 255, 255)
# ) -> Image.Image:
#     if not images:
#         raise ValueError("No images to merge.")
#     max_w = max(im.size[0] for im in images)
#     # normalize width
#     resized = []
#     for im in images:
#         w, h = im.size
#         if w != max_w:
#             scale = max_w / w
#             im = im.resize((max_w, int(h * scale)), Image.Resampling.BICUBIC)
#         resized.append(im)
#     total_h = sum(im.size[1] for im in resized) + pad * (len(resized) - 1)
#     canvas = Image.new("RGB", (max_w, total_h), bg)
#     y = 0
#     for im in resized:
#         canvas.paste(im, (0, y))
#         y += im.size[1] + pad
#     return canvas


# # -------------------------
# # OCR & parsing
# # -------------------------
# def ocr_text(image: Image.Image) -> str:
#     out = OCR(image)
#     print(f"output {out}")
#     return (out[0]["generated_text"] if out else "").strip()


# # Size patterns
# ALPHA = r"(?:XXXS|XXS|XS|S|M|L|XL|XXL|XXXL|XXXXL|[1-4]X)"
# REGION = r"(?:EU|EUR|UK|US|USA|INT|FR|IT|CN|JP|MX|BR|DE)"
# SEPAR = r"[:=]?\s*"

# PATTERNS = [
#     re.compile(r"\bW\s*(\d{1,2})\s*L\s*(\d{1,2})\b", re.IGNORECASE),  # W32 L34
#     re.compile(r"\b(\d{2})[xX/](\d{2})\b"),  # 32x34, 32/34
#     re.compile(
#         rf"\b({REGION}){SEPAR}(\d{{1,3}}(?:/\d{{1,3}}[A-Z]?)?)\b", re.IGNORECASE
#     ),  # EU 40, CN 170/92A
#     re.compile(rf"\b({REGION}){SEPAR}({ALPHA})\b", re.IGNORECASE),  # US M, UK XL, INT S
#     re.compile(
#         rf"\b(?:size|talla|tamanho|taglia){SEPAR}({ALPHA}|\d{{1,3}})\b", re.IGNORECASE
#     ),  # Size: M, Talla 38
#     re.compile(rf"\b({ALPHA})\b"),  # single alpha -> INT
# ]

# VALID_ALPHA = {
#     "XXXS",
#     "XXS",
#     "XS",
#     "S",
#     "M",
#     "L",
#     "XL",
#     "XXL",
#     "XXXL",
#     "XXXXL",
#     "1X",
#     "2X",
#     "3X",
#     "4X",
# }
# VALID_SYSTEMS = {"EU", "UK", "US", "INT", "FR", "IT", "CN", "JP", "MX", "BR", "DE"}


# def _norm_region(r: str) -> str:
#     r = r.upper()
#     return {"EUR": "EU", "USA": "US"}.get(r, r)


# def _as_size_string(system: str, value: str) -> str:
#     return f"{system} {value}"


# def extract_sizes(text: str) -> List[str]:
#     """
#     Enforce rules:
#       (1) Include size system (EU/UK/US/INT/...) + value
#       (2) If system is not distinguishable, map alpha to INT
#       (3) Drop invalid values like "US F"
#     """
#     print(text)
#     sizes: list[str] = []
#     if not text:
#         return sizes

#     # First pass: explicit system + value
#     for rx in PATTERNS:
#         for m in rx.finditer(text):
#             raw = m.group(0)

#             # W/L and 32x34 -> INT W:xx L:yy (we keep as INT for tees; still useful metadata)
#             if rx.pattern.startswith(r"\bW"):
#                 waist, inseam = int(m.group(1)), int(m.group(2))
#                 sizes.append(_as_size_string("INT", f"W{waist} L{inseam}"))
#                 continue
#             if "[xX/]" in rx.pattern:
#                 waist, inseam = int(m.group(1)), int(m.group(2))
#                 sizes.append(_as_size_string("INT", f"W{waist} L{inseam}"))
#                 continue

#             # Region + numeric or alpha
#             if (
#                 "REGION" in rx.pattern
#                 or "(?:EU|EUR|UK|US|USA|INT|FR|IT|CN|JP|MX|BR|DE)" in rx.pattern
#             ):
#                 system = _norm_region(m.group(1))
#                 value = (
#                     m.group(2).upper() if m.lastindex and len(m.groups()) >= 2 else ""
#                 )
#                 if system not in VALID_SYSTEMS:
#                     continue
#                 # Filter invalid alpha like US F
#                 if re.fullmatch(ALPHA, value, re.IGNORECASE):
#                     if value.upper() not in VALID_ALPHA:
#                         continue
#                 sizes.append(_as_size_string(system, value))
#                 continue

#             # Labeled without system: map alpha -> INT; numeric remains systemless -> INT
#             if "size|talla|tamanho|taglia" in rx.pattern:
#                 val = m.group(1).upper()
#                 if re.fullmatch(ALPHA, val, re.IGNORECASE):
#                     if val in VALID_ALPHA:
#                         sizes.append(_as_size_string("INT", val))
#                 else:
#                     # Numeric like "Size 38" -> assume EU for apparel if you prefer; here keep INT
#                     sizes.append(_as_size_string("INT", val))
#                 continue

#             # Standalone alpha -> INT
#             if re.fullmatch(ALPHA, m.group(1) or "", re.IGNORECASE):
#                 val = (m.group(1) or "").upper()
#                 if val in VALID_ALPHA:
#                     sizes.append(_as_size_string("INT", val))
#                 continue

#     # Deduplicate, preserve order
#     dedup: list[str] = []
#     seen: set[str] = set()
#     for s in sizes:
#         if s not in seen:
#             seen.add(s)
#             dedup.append(s)
#     return dedup


# # Very light brand heuristic: pick the most “prominent” all-caps token that isn't a stopword.
# BRAND_STOP = {
#     "SIZE",
#     "TALLA",
#     "TAMANHO",
#     "TAGLIA",
#     "MADE",
#     "IN",
#     "COTTON",
#     "POLYESTER",
#     "ELASTANE",
#     "SPDX",
#     "WASH",
#     "DRY",
#     "DO",
#     "NOT",
#     "BLEACH",
#     "IRON",
#     "CHINA",
#     "BANGLADESH",
#     "VIETNAM",
#     "TURKEY",
#     "EUR",
#     "EU",
#     "UK",
#     "US",
#     "USA",
#     "FR",
#     "IT",
#     "CN",
#     "INT",
# }


# def extract_brand(text: str) -> str | None:
#     if not text:
#         return None
#     # candidates: words with >=3 letters, mostly uppercase
#     tokens = re.findall(r"[A-Za-z][A-Za-z\-]{2,}", text)
#     candidates: Dict[str, int] = {}
#     for t in tokens:
#         up = t.upper()
#         if up in BRAND_STOP:
#             continue
#         # score by all-caps and length
#         score = (2 if t.isupper() else 0) + min(len(up), 10)
#         candidates[up] = max(candidates.get(up, 0), score)
#     if not candidates:
#         return None
#     # Return the top-scoring token
#     return sorted(candidates.items(), key=lambda kv: kv[1], reverse=True)[0][0].title()
import torch
from typing import List
from io import BytesIO
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, HttpUrl
import httpx
from PIL import Image

# "microsoft/trocr-base-printed"
MODEL_ID = "microsoft/trocr-large-printed"  # switch to base if you need lighter
DEVICE = 0 if torch.cuda.is_available() else -1


# -------- I/O (input stays Gemini-compatible) --------
class ExtractRequest(BaseModel):
    article_id: str
    image_urls: List[HttpUrl]
    prompt: str


class RawExtractResponse(BaseModel):
    raw_text: str  # concatenated text from all images
    per_image_text: List[str]
    model_name: str


def ocr_image(img: Image.Image) -> str:
    out = OCR(img)
    return (out[0]["generated_text"] if out else "").strip()
