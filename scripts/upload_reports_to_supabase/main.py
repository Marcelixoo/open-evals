"""
Script to read evaluation reports from GCS and upload them directly to Supabase
without saving files locally. Designed for use in CI environments.
"""

import argparse
from datetime import datetime
import io
import re
import pandas as pd
from google.cloud import storage
from dotenv import load_dotenv
from scripts.upload_reports_to_supabase.ingestion import (
    insert_report,
    insert_articles_from_df,
)
from scripts.upload_reports_to_supabase.helpers import parse_feature_and_title

load_dotenv()

TIMESTAMP_PATTERN = re.compile(r"(\d{8})")


def is_blob_new_enough(blob_name: str, min_date: datetime) -> bool:
    """
    Checks if the blob contains a timestamp equal to or newer than min_date.
    """
    match = TIMESTAMP_PATTERN.search(blob_name)
    if not match:
        return False
    blob_date = datetime.strptime(match.group(1), "%Y%m%d")
    return blob_date >= min_date


def stream_and_upload_csvs(
    gcs_uri: str, min_date_str: str, target_report: str | None = None
):
    """
    Reads evaluation CSVs directly from GCS and uploads data to Supabase.

    Expected CSV names:
      - report_mispredictions.csv
      - report_material_composition_mispredictions.csv
      - report_size_mispredictions.csv
      - report_fit_mispredictions.csv
    """
    try:
        min_date = datetime.strptime(min_date_str, "%Y%m%d")
    except ValueError as exc:
        raise ValueError(f"Invalid date format: {min_date_str}. Use YYYYMMDD.") from exc

    bucket_name, *blob_name_parts = gcs_uri.replace("gs://", "").split("/")
    blob_prefix = "/".join(blob_name_parts)

    storage_client = storage.Client(project="momox-ml-build")
    bucket = storage_client.bucket(bucket_name)

    matched = False

    for blob in bucket.list_blobs(prefix=blob_prefix):
        parsed = parse_feature_and_title(blob.name, folder_name="")

        if not parsed:
            continue

        relative_path = blob.name[len(blob_prefix) :].lstrip("/")

        # Expect structure: <folder_name>/<file.csv>
        parts = relative_path.split("/", 1)
        if len(parts) < 2:
            continue
        folder_name = parts[0]

        if target_report:
            if folder_name != target_report:
                continue
            matched = True
        else:
            if not is_blob_new_enough(blob.name, min_date):
                continue

        parsed = parse_feature_and_title(blob.name, folder_name)
        if not parsed:
            continue
        _, report_title = parsed

        print(f"Processing {blob.name} → report title: {report_title}")
        report_id, report_already_exists = insert_report(report_title)

        buffer = io.BytesIO()
        blob.download_to_file(buffer)
        buffer.seek(0)

        df = pd.read_csv(buffer)
        insert_articles_from_df(report_id, df, report_already_exists)

    if target_report and not matched:
        raise FileNotFoundError(
            f"Report folder '{target_report}' not found in {gcs_uri}"
        )


def main():
    """
    CLI entry point for streaming ingestion from GCS to Supabase.
    """
    parser = argparse.ArgumentParser(
        description="Stream report_mispredictions.csv from GCS and upload to Supabase."
    )
    parser.add_argument(
        "--gcs_uri",
        type=str,
        default="gs://momox-ml-build-model-artifacts/experiments/fashion_care_label/stage/",
        help="The GCS URI to look for reports in (e.g., gs://bucket/folder/)",
    )
    parser.add_argument(
        "--min_date",
        type=str,
        default="20250729",
        help="The minimum timestamp (YYYYMMDD) to filter report folders",
    )
    parser.add_argument(
        "--report_filename",
        type=str,
        default=None,
        help="If set, only this folder (e.g., 20250730-133507-poc-care-label) will be processed",
    )

    args = parser.parse_args()
    stream_and_upload_csvs(args.gcs_uri, args.min_date, args.report_filename)


if __name__ == "__main__":
    main()
