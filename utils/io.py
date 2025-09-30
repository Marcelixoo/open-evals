import os
import json
import yaml
import logging
import pathlib

import pandas as pd
from typing import Any
from google.cloud import storage

import configuration

_LOG = logging.getLogger(__name__)


def read_gcs_object_as_bytes(gcs_path: str, client: storage.Client):
    bucket_name, object_name = gcs_path.split("gs://")[1].split("/", 1)
    bucket = client.get_bucket(bucket_name)
    blob = bucket.blob(object_name)
    return blob.download_as_bytes()  # Download binary content


def get_bucket_name_and_fs_path(out_path_gcs: str):
    """
    :param out_path_gcs: uri gcs path
    :return: bucket name and file system path in gcs
    """
    assert "gs://" in out_path_gcs
    bucket_name = out_path_gcs.replace("gs://", "").split("/")[0]
    file_system_path = out_path_gcs.replace(f"gs://{bucket_name}/", "")
    return bucket_name, file_system_path


def download_gcs_file_as_text(fn: str, project_id: str = None) -> str:
    """
    Download a file from GCS and return its contents as a string.
    """
    bucket_name, file_system_path = get_bucket_name_and_fs_path(os.path.dirname(fn))
    client = storage.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    bucket = client.bucket(bucket_name)
    blob = bucket.blob(os.path.join(file_system_path, os.path.basename(fn)))
    return blob.download_as_text()


def load_json_using_gcs_client(fn: str, project_id: str = None):
    contents = download_gcs_file_as_text(fn, project_id)
    try:
        return json.loads(contents)
    except json.JSONDecodeError:
        return pd.read_json(contents, lines=True)


def save_json_using_gcs_client(
    fn: str, data: Any, indent: int = 4, project_id: str = None
):
    bucket_name, file_system_path = get_bucket_name_and_fs_path(os.path.dirname(fn))
    client = storage.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )
    bucket = client.get_bucket(bucket_name)
    blob = bucket.blob(file_system_path + f"/{os.path.basename(fn)}")
    blob.upload_from_string(json.dumps(data, indent=indent, default=str))


def mkdir_using_gcs_client(path: str, project_id: str = None):
    client = storage.Client(
        project=project_id or configuration.RUNTIME_CONFIG["PROJECT_ID"]
    )

    bucket_name, file_system_path = get_bucket_name_and_fs_path(path)
    bucket = client.get_bucket(bucket_name)

    blob = bucket.blob(file_system_path + "/")
    path_did_not_exist = not blob.exists()
    if path_did_not_exist:
        blob.upload_from_string("")


def mkdirs(path: str, verbose=False, project_id: str = None) -> str:
    """Create directory and all necessary parent directories, or nothing if already existent.

    :param path: directory path
    :param verbose: print verbose level
    :param project_id

    :return directory path
    """
    if "gs://" in path:
        mkdir_using_gcs_client(path, project_id=project_id)
    else:
        p = pathlib.Path(path)
        path_did_not_exist = not p.exists()
        p.mkdir(parents=True, exist_ok=True)
        if verbose and path_did_not_exist:
            print("Made directory(s):", path)
    return path


def save_json(fn: str, data: Any, indent: int = 4, project_id: str = None):
    if "gs://" in fn:
        save_json_using_gcs_client(fn, data, indent, project_id)
    else:
        with open(fn, "wb") as outfile:
            outfile.write(json.dumps(data, indent=4, default=str).encode("utf-8"))


def load_json(fn: str, project_id: str = None):
    if "gs://" in fn:
        return load_json_using_gcs_client(fn, project_id=project_id)
    else:
        with open(str(fn)) as f:
            return json.load(f)


def load_yaml(fn: str):
    with open(str(fn)) as f:
        return yaml.safe_load(f)


def read_sql_template(sql_file: str) -> str:
    """Reads the SQL template from a file."""
    with open(sql_file, "r") as f:
        sql_query = f.read()
    return sql_query


def read_file(file: str) -> str:
    """Reads the content of a file."""
    if ".sql" in file:
        return read_sql_template(file)
    elif ".json" in file:
        return load_json(file)
    elif ".yaml" in file or ".yml" in file:
        return load_yaml(file)
    else:
        with open(file, "r") as f:
            return f.read()


def save_file(file: str, content: Any):
    """Saves content to a file."""
    if ".json" in file:
        save_json(file, content)
    elif ".yaml" in file or ".yml" in file:
        with open(file, "w") as f:
            yaml.safe_dump(content, f)
    else:
        with open(file, "w") as f:
            f.write(content)



