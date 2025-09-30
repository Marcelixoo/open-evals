"""
Module to ingest reports and articles into Supabase.
This module provides functions to insert report metadata and articles from CSV files
into the Supabase database.
"""

import os

# import json
import pandas as pd
from supabase import create_client, Client
from scripts.upload_reports_to_supabase.helpers import (
    clean_raw_prediction,
    normalize_value,
    as_storage_list,
    extract_report_timestamp,
)

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


def insert_report(folder_name: str) -> (int, bool):
    """
    Inserts a new row into public.report table.

    Args:
        folder_name (str): Name of the folder, used as filename and timestamp source.

    Returns:
        int: The ID of the inserted report row.
    """
    created_at = extract_report_timestamp(folder_name)

    existing_report = (
        supabase.table("report")
        .select("id")
        .eq("filename", folder_name)
        .limit(1)
        .execute()
    )

    if existing_report.data:
        return existing_report.data[0]["id"], True

    result = (
        supabase.table("report")
        .upsert({"filename": folder_name, "created_at": created_at.isoformat()})
        .execute()
    )
    return result.data[0]["id"], False


def insert_articles_from_df(
    report_id: int, df: pd.DataFrame, report_already_exists: bool
):
    """
    Inserts rows into public.article from a CSV, pushing unknown columns to extra_metadata.

    Args:
        report_id (int): ID of the report to associate articles with.
        df (str): Path to the CSV file.
    """
    known_fields = {
        "uuid_sku",
        "raw_prediction",
        "care_label_image_url",
        "predicted_size",
        "real_size",  # deprecated in favour of groundtruth_size
        "groundtruth_size",
        "prompt",
        "predicted_fit",
        "real_fit",
    }

    for _, row in df.iterrows():
        row_dict = row.to_dict()

        article_data = {
            k: normalize_value(row_dict[k]) for k in known_fields if k in row_dict
        }

        article_data["raw_prediction"] = clean_raw_prediction(
            row_dict.get("raw_prediction", "")
        )

        # "predicted_label_material" maps to "predicted_material_composition"
        article_data["predicted_material_composition"] = as_storage_list(
            row_dict.get("predicted_label_material", "")
        )
        # "label_material_names" maps to "real_material_composition"
        article_data["real_material_composition"] = as_storage_list(
            row_dict.get("label_material_names", "")
        )

        extra = {
            k: normalize_value(row_dict[k]) for k in row_dict if k not in known_fields
        }

        article_data.update({"report_id": report_id, "extra_metadata": extra})

        print(f"Inserting article: {article_data['uuid_sku']} for report {report_id}")
        # print(f"Payload: {json.dumps(article_data, indent=2)}")

        if report_already_exists:
            existing = (
                supabase.table("article")
                .select("id")
                .eq("report_id", report_id)
                .eq("uuid_sku", article_data["uuid_sku"])
                .execute()
            )

            if existing.data and len(existing.data) > 0:
                supabase.table("article").update(article_data).eq(
                    "report_id", report_id
                ).eq("uuid_sku", article_data["uuid_sku"]).execute()
            else:
                supabase.table("article").insert(article_data).execute()
        else:
            supabase.table("article").insert(article_data).execute()
