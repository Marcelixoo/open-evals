import math
import pandas as pd
import pytest

from scripts.upload_reports_to_supabase.helpers import (
    normalize_value,
    parse_feature_and_title,
    as_storage_list,
    extract_report_timestamp,
)


@pytest.mark.parametrize(
    "input_value,expected",
    [
        ("unknown", None),
        (" UNKNOWN ", None),
        (pd.NA, None),
        (float("nan"), None),
        ("[1, 2, 3]", [1, 2, 3]),
        ('{"a": 1}', {"a": 1}),
        ("hello", "hello"),
        (42, 42),
    ],
)
def test_normalize_value(input_value, expected):
    result = normalize_value(input_value)

    if expected is None:
        assert result is None
    elif isinstance(expected, float) and math.isnan(expected):
        assert math.isnan(result)
    else:
        assert result == expected


@pytest.mark.parametrize(
    "input_value,expected",
    [
        (["cotton", "elastane"], "cotton, elastane"),
        ('["cotton", "elastane"]', "cotton, elastane"),
        ('["unknown", "elastane"]', "elastane"),
    ],
)
def test_as_storage_list(input_value, expected):
    result = as_storage_list(input_value)

    if expected is None:
        assert result is None
    elif isinstance(expected, float) and math.isnan(expected):
        assert math.isnan(result)
    else:
        assert result == expected


@pytest.mark.parametrize(
    "input_value,expected",
    [
        (
            ("report_mispredictions.csv", "20250826-220054-poc-care-label"),
            "20250826-220054-poc-care-label",
        ),
        (
            ("report_size_mispredictions.csv", "20250826-220054-poc-care-label"),
            "(size) 20250826-220054-poc-care-label",
        ),
        (
            ("report_fit_mispredictions.csv", "20250826-220054-poc-care-label"),
            "(fit) 20250826-220054-poc-care-label",
        ),
        (
            (
                "report_material_composition_mispredictions.csv",
                "20250826-220054-poc-care-label",
            ),
            "(mat) 20250826-220054-poc-care-label",
        ),
        (
            (
                "report_another_feature_mispredictions.csv",
                "20250826-220054-poc-care-label",
            ),
            "20250826-220054-poc-care-label",
        ),
    ],
)
def test_parse_feature_and_title(input_value, expected):
    blob, folder = input_value
    _, result = parse_feature_and_title(blob, folder)

    assert result == expected


from datetime import datetime


def test_extract_report_timestamp_without_prefix():
    want = datetime.strptime("20250918", "%Y%m%d")
    got = extract_report_timestamp(folder_name="20250918-151847-poc-care-label")

    assert want == got


def test_extract_report_timestamp_with_prefix():
    want = datetime.strptime("20250918", "%Y%m%d")
    got = extract_report_timestamp(folder_name="(mat) 20250918-151847-poc-care-label")

    assert want == got


def test_extract_report_timestamp_with_invalid_datetime():
    with pytest.raises(ValueError):
        extract_report_timestamp(folder_name="(mat) 2025-09-18-151847-poc-care-label")
