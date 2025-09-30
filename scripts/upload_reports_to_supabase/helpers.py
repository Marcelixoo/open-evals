"""
Helper functions for cleaning and processing raw predictions.
"""

import ast
import json
import re
from datetime import datetime
import pandas as pd

folder_name_pattern = re.compile(r"(\d{8})")


def extract_report_timestamp(folder_name: str) -> datetime:
    """
    Extracts the timestamp from the folder name.

    Args:
        folder_name (str): Folder name containing a date pattern like 20250729-073441.

    Returns:
        datetime: Parsed timestamp.
    """
    match = folder_name_pattern.search(folder_name)
    if match:
        return datetime.strptime(match.group(1), "%Y%m%d")
    raise ValueError(f"No valid YYYYMMDD timestamp in folder name: {folder_name}")


def clean_raw_prediction(raw: str) -> str:
    """
    Cleans a raw_prediction string by removing markdown formatting and
    converting it into a valid JSON string.

    Args:
        raw (str): The raw prediction string, potentially wrapped with ```json markers and escaped newlines.

    Returns:
        str: A valid JSON string.
    """
    cleaned = re.sub(r"^```json|```$", "", raw.strip(), flags=re.IGNORECASE).strip()
    cleaned = cleaned.replace("\\n", " ")
    cleaned = re.sub(r"[\x00-\x1F]+", " ", cleaned)

    try:
        obj = json.loads(cleaned)
        return json.dumps(obj, ensure_ascii=False)
    except json.JSONDecodeError as e:
        raise ValueError(
            f"Failed to clean and parse JSON: {e}\nOriginal string:\n{cleaned}"
        ) from e


def normalize_value(value):
    """
    Normalize a value by converting 'unknown' or NaN to None.
    """
    if pd.isna(value):
        return None
    if isinstance(value, str) and value.strip().lower() == "unknown":
        return None
    if isinstance(value, str):
        try:
            return ast.literal_eval(value)
        except (ValueError, SyntaxError, TypeError):
            return value
    return value


def as_storage_list(value) -> str:
    """
    Normalize list values for storage as a
    comma-separated string.
    """

    def stringify(value) -> str:
        if isinstance(value, list):
            cleanned = [i for i in value if normalize_value(i) is not None]
            return ", ".join(cleanned)
        return value

    if isinstance(value, str):
        return stringify(normalize_value(value))
    return stringify(value)


FEATURE_RX = re.compile(r"report(?:_(?P<feature>[A-Za-z_]+))?_mispredictions\.csv$")

FEATURE_TITLE_PREFIX = {
    None: "",  # empty feature -> no prefix
    "": "",
    "material_composition": "(mat) ",
    "size": "(size) ",
    "fit": "(fit) ",
}


def parse_feature_and_title(
    blob_name: str, folder_name: str
) -> tuple[str | None, str] | None:
    """
    From a blob name like ".../report_material_composition_mispredictions.csv"
    return (feature, report_title). If it doesn't match the expected pattern, return None.

    report_title follows:
      - no feature  -> "20250826-220054-poc-care-label"
      - 'material_composition' -> "(mat) 20250826-220054-poc-care-label"
      - 'size' -> "(siz) 20250826-220054-poc-care-label"
      - 'fit'  -> "(fit) 20250826-220054-poc-care-label"
    """
    m = FEATURE_RX.search(blob_name)
    if not m:
        return None
    feature = (m.group("feature") or "").strip() or None
    prefix = FEATURE_TITLE_PREFIX.get(feature, "") if feature else ""
    title = f"{prefix}{folder_name}"
    return feature, title
