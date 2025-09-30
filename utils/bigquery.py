import copy
import time
import logging
from typing import List
import pandas as pd

from google.cloud import bigquery
from google.api_core import exceptions

import configuration

_LOG = logging.getLogger(__name__)


def write_dataframe_to_bigquery(
    table_id: str,
    df: pd.DataFrame,
    schema_spec: List[bigquery.SchemaField],
    write_disposition: str = None,
    project_id: str = None,
):
    """
    :param table_id: id of the target table
    :param df: dataframe
    :param schema_spec: https://cloud.google.com/bigquery/docs/samples/bigquery-load-table-dataframe
    :param write_disposition: check https://cloud.google.com/bigquery/docs/reference/rest/v2/Job
    :param project_id
    """
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    job_config = bigquery.LoadJobConfig(
        schema=schema_spec,
        write_disposition=write_disposition or "WRITE_APPEND",
    )
    job = client.load_table_from_dataframe(
        df, table_id, job_config=job_config
    )  # Make an API request.
    job.result()  # Wait for the job to complete.

    table = client.get_table(table_id)  # Make an API request.
    print(
        "Loaded {} rows and {} columns to {}".format(
            table.num_rows, len(table.schema), table_id
        )
    )


def write_in_chunks_dataframe_to_bigquery(
    table_id: str,
    df: pd.DataFrame,
    schema_spec: List[bigquery.SchemaField],
    write_disposition: str = None,
    project_id: str = None,
    chunksize: int = 50000,
):
    """
    Writes a pandas DataFrame to BigQuery in chunks to avoid high memory usage.

    :param table_id: id of the target table
    :param df: dataframe to upload
    :param schema_spec: BigQuery schema specification
    :param write_disposition: WRITE_TRUNCATE, WRITE_APPEND, or WRITE_EMPTY
    :param project_id: GCP project ID
    :param chunksize: number of rows per chunk
    """
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )

    # Configure initial job settings
    initial_job_config = bigquery.LoadJobConfig(
        schema=schema_spec,
        write_disposition=write_disposition or "WRITE_APPEND",
    )

    # Split DataFrame into chunks
    chunks = [df[i : i + chunksize] for i in range(0, len(df), chunksize)]

    for i, chunk in enumerate(chunks):
        # Create a new job config for each chunk
        chunk_job_config = copy.deepcopy(initial_job_config)

        # Handle write disposition for WRITE_TRUNCATE
        if write_disposition == "WRITE_TRUNCATE" and i > 0:
            chunk_job_config.write_disposition = "WRITE_APPEND"

        # Execute load job
        job = client.load_table_from_dataframe(
            chunk, table_id, job_config=chunk_job_config
        )
        job.result()

    # Get final table stats
    table = client.get_table(table_id)
    _LOG.info(
        "Loaded {} rows and {} columns to {}".format(
            table.num_rows, len(table.schema), table_id
        )
    )


def check_if_bq_table_exists(table_id: str, project_id: str = None):
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    try:
        client.get_table(table_id)
        _LOG.info(f"++++ Table {table_id} already exists ++++")
        return True
    except exceptions.NotFound:
        _LOG.info(f"++++ Table {table_id} does not exist ++++")
        return False


def create_bigquery_table(
    table_id: str,
    schema: List[bigquery.SchemaField],
    project_id: str = None,
    replace: bool = False,
):
    """
    :param table_id: id of the target table
    :param schema: https://cloud.google.com/bigquery/docs/tables#create_an_empty_table_with_a_schema_definition
    :param replace: whether to replace existing table or create new table
    :param project_id
    """
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    if check_if_bq_table_exists(table_id, project_id) and replace:
        # we want to delete it if exists
        client.delete_table(table_id, not_found_ok=True)

    table = bigquery.Table(table_id, schema=schema)
    table = client.create_table(table)  # Make an API request.
    _LOG.info(
        f"++++ Created table {table.project}.{table.dataset_id}.{table.table_id} ++++"
    )


def get_all_data_from_table(table_id: str, project_id: str = None) -> pd.DataFrame:
    """
    Retrieve all data from a bigquery table without querying
    """
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    table = bigquery.Table(table_id)
    rows = client.list_rows(table)
    return rows.to_dataframe(create_bqstorage_client=False)


def get_bq_table_as_dataframe(
    query: str = None, project_id: str = None
) -> pd.DataFrame:
    """
    Get BigQuery table as a pandas dataframe
    """
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    df = client.query_and_wait(query).to_dataframe()
    return df


def export_table_to_gcs(destination_uri: str, table_name: str, project_id: str = None):
    assert "gs://" in destination_uri
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    table = bigquery.Table(table_name)
    extract_job = client.extract_table(table, destination_uri)  # API request
    extract_job.result()  # Waits for job to complete.
    _LOG.info(f"++++ Table exported to {destination_uri}")


def insert_rows_on_table(
    client: bigquery.Client,
    table: str,
    data: list[dict],
    max_retries: int = 10,
    retry_delay: int = 30,
):
    """
    Insert rows in bigquery table by allowing re-tries in case the table is truncated, this avoids
    racing conditions
    """
    errors = None
    for attempt in range(max_retries):
        try:
            errors = client.insert_rows_json(table, data)
            if not errors:
                break  # Success, exit retry loop
            else:
                _LOG.error(f"BigQuery insert errors on attempt {attempt + 1}: {errors}")
                if attempt < max_retries - 1:
                    time.sleep(retry_delay)
        except exceptions.NotFound as e:
            _LOG.warning(
                f"Table not found, retrying in {retry_delay} seconds (attempt {attempt + 1}/{max_retries}): {e}"
            )
            if attempt < max_retries - 1:
                time.sleep(retry_delay)
            else:
                raise RuntimeError(
                    f"Failed to insert rows after {max_retries} retries: {e}"
                ) from e
        except Exception as e:
            _LOG.error(f"Unexpected error during insert: {e}")
            raise RuntimeError(f"Failed to insert rows: {e}") from e

    if errors:
        _LOG.error(f"BigQuery insert errors after retries: {errors}")
        raise RuntimeError("Failed to insert rows into BigQuery")


def run_query_to_dataframe(query: str = None, project_id: str = None) -> pd.DataFrame:
    """
    Runs a SQL query on BigQuery and returns the results as a pandas DataFrame.

    Args:
        query (str): The SQL query to execute.
        project_id (str): Your GCP project ID.

    Returns:
        pd.DataFrame: Resulting data from the query.
    """
    client = bigquery.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    query_job = client.query(query)
    result = query_job.result()
    df = result.to_dataframe()
    return df

