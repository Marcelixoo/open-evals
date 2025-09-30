import re
import numpy as np
import pandas as pd
from collections import defaultdict
from typing import List, Dict, Optional, Tuple
from jinja2 import Environment, StrictUndefined

import utils.io
import utils.bigquery
import utils.data_structures

MPC_SIZES_GCS_URI = "gs://momox-ml-build-data-artifacts/MPC/sizes_data/sizes_from_MPC.json"
MPC_LABEL_MATERIAL_GCS_URI = "gs://momox-ml-build-data-artifacts/MPC/label_material_data/label_material_from_MPC.json"
DESCRIPTION_LIST_URI = "gs://momox-ml-build-data-artifacts/description_lists/warehouse_description_list.json"

GER_EN_SIZES = {
    "Kragenweite": "collar",
    "Kurzgröße": "short",
    "Langgröße": "large",
    "Schuhgröße": "shoe",
    "Kindergröße": "children",
    "Sondergröße": "special",
    "Standardgröße": "standard",
}


def get_context_maps() -> dict[str, pd.DataFrame]:
    """Fetches the size and label material maps from the BigQuery database."""
    sizes_query = """
    SELECT 
        LOWER(REPLACE(uuid, '-', '')) AS uuid,
        name AS size_name,
        unit AS size_unit,
        value AS size_value
    FROM `momox-ml-build.fashion_care_label.sizes_list`
    """

    label_material_query = """
    SELECT
        LOWER(REPLACE(id, '-', '')) AS uuid,
        name AS label_material_name
    FROM `momox-ml-build.fashion_care_label.label_material_list`
    """

    genders_query = """
    SELECT
        LOWER(REPLACE(uuid, '-', '')) AS uuid,
        gender AS gender_name
    FROM `momox-ml-build.fashion_mappings.genders`
    """

    article_types_query = """
    SELECT
        LOWER(REPLACE(uuid, '-', '')) AS uuid,
        article_type AS article_type_name
    FROM `momox-ml-build.fashion_mappings.article_types`
    """

    brand_query = """
    SELECT
        LOWER(REPLACE(uuid, '-', '')) AS uuid,
        brand AS brand_name
    FROM `momox-ml-build.fashion_mappings.brands`
    """

    sizes = utils.bigquery.get_bq_table_as_dataframe(sizes_query)
    label_material = utils.bigquery.get_bq_table_as_dataframe(label_material_query)
    genders = utils.bigquery.get_bq_table_as_dataframe(genders_query)
    article_types = utils.bigquery.get_bq_table_as_dataframe(article_types_query)
    brands = utils.bigquery.get_bq_table_as_dataframe(brand_query)

    sizes["size_name"] = sizes["size_name"].apply(lambda x: GER_EN_SIZES.get(x, x))

    return {
        "sizes": sizes,
        "label_material": label_material,
        "genders": genders,
        "article_types": article_types,
        "brands": brands,
    }


def get_size_priorities() -> pd.DataFrame:
    """Fetches the size priority list from the BigQuery database."""
    size_priorities = utils.bigquery.get_all_data_from_table(
        table_id="momox-ml-build.fashion_care_label.sizes_priority_list"
    )
    return size_priorities


def get_article_types() -> pd.DataFrame:
    """Fetches the article types from the BigQuery database."""
    article_types = utils.bigquery.get_all_data_from_table(
        table_id="momox-ml-build.fashion_care_label.article_types"
    )
    return article_types


def get_preprocessed_description_list() -> list:
    """Fetches the preprocessed description list from GCS.

    Returns:
        list:  A list of dictionaries containing article type, gender, and size UUIDs.
    """

    description_list = utils.io.load_json(DESCRIPTION_LIST_URI)
    preprocessed_list = []
    for description in description_list:
        category_info = description["category"]
        article_type_uuid = category_info["type"].replace("-", "").lower()
        gender_uuid = category_info["gender"].replace("-", "").lower()

        size_info = [
            assignable
            for assignable in description["assignable_attributes"]
            if assignable.get("id") == "size"
        ]
        if size_info:
            size_info = size_info[0]
            size_uuid = size_info["variant_data"]["restrict_to_items"]
            if not isinstance(size_uuid, list):
                size_uuid = [size_uuid]
            preprocessed_list.append(
                {
                    "article_type": article_type_uuid,
                    "gender": gender_uuid,
                    "size_uuid": [uuid.replace("-", "").lower() for uuid in size_uuid],
                }
            )
    return preprocessed_list


def check_if_size_mpc(size_dict: dict[str, str]) -> bool:
    """Check if the size dictionary is empty or contains only empty values."""
    return all(value != "" for value in size_dict.values())


def get_mpc_size_mapping() -> list[dict]:
    """Get a size mapping from the MPC data. The result is a list containing dictionaries with the following structure:
    e.g
    [
        ...,
        {
            'uuid': 'c5d060c2a592467a95dec988d07d2fad',
            'size_system': 'US',
            'value': '4',
            'size_type': 'standard',
            'relatable_uuids': ['fe35b521dc4a48a7b131e11522bc226f'],
            'relatable_size_names': ['INT: S'],
            'genders_allowed': ['b5c7639243b44427acf5692540271690'],
            'article_types_allowed': ['2f84389cf5ba4685b1839a91a2a9e2db',
            'e496505f70994a0995d78351ae8f1418',
            'bbfcba02dcab41f49a2c7b2f7ff880d9',
            'c958a8a038e1448987ef40e42c3bf273']
        },
    ...
    ]
    """
    mpc_map = utils.io.load_json(MPC_SIZES_GCS_URI)
    mpc_values = mpc_map["results"]

    description_list = get_preprocessed_description_list()

    mappings = []
    for size_dict in mpc_values:
        uuid = size_dict["uuid"].replace("-", "").lower()
        mapping = {
            "uuid": uuid,
            "size_system": size_dict["size_system"],
            "value": size_dict["value"],
            "size_type": size_dict["size_type"],
            "relatable_size_uuids": [],
            "relatable_size_names": [],
        }

        # genders that are allowed for this particular size
        mapping["genders_allowed"] = list(
            set(ex["gender"] for ex in description_list if uuid in ex["size_uuid"])
        )
        # articles that are allowed for this particular size
        mapping["article_types_allowed"] = list(
            set(
                ex["article_type"] for ex in description_list if uuid in ex["size_uuid"]
            )
        )

        # Extract relation to other sizes
        momox_fashion_mapping = size_dict["marketplace_mapping"]["momoxfashion"]
        relatable_sizes = {
            k: v for k, v in momox_fashion_mapping.items() if check_if_size_mpc(v)
        }

        for _, relatable_size_dict in relatable_sizes.items():
            mapping["relatable_size_uuids"].extend(
                [
                    ex["uuid"].replace("-", "").lower()
                    for ex in mpc_values
                    if ex["size_system"] == relatable_size_dict["size_system"]
                    and ex["value"] == relatable_size_dict["value"]
                    and ex["size_type"]
                    == size_dict[
                        "size_type"
                    ]  # if original is shoes then check for shoes only
                ]
            )
            mapping["relatable_size_names"].append(
                f"{relatable_size_dict['size_system']}: {relatable_size_dict['value']}"
            )

        mappings.append(mapping)
    return mappings


def get_sizes_from_description_lists(
    article_type_to_filter: str, description_list: pd.DataFrame
) -> pd.DataFrame:
    """Fetches the description lists from the BigQuery database."""
    filtered_size_attributes = []
    for description in description_list:
        description_article_type = (
            description.get("category", {}).get("type", "").replace("-", "").lower()
        )
        if description_article_type == article_type_to_filter:
            attributes = description.get("assignable_attributes", [])
            for attribute in attributes:
                if attribute.get("id") == "size":
                    filtered_size_attributes.append(attribute)
                    break

    formatted_sizes = [
        uuid.replace("-", "").lower()
        for size_attributes in filtered_size_attributes
        for uuid in size_attributes.get("variant_data", {}).get("restrict_to_items", [])
    ]

    sizes_df = pd.DataFrame(
        formatted_sizes, columns=["allowed_sizes"]
    ).drop_duplicates()
    return sizes_df


def find_all_matching_rules(row_key, rules_df):
    gender, article_type, brand = row_key

    if rules_df is None or rules_df.empty:
        return []

    g = rules_df["uuid_gender"]
    a = rules_df["uuid_article_type"]
    b = rules_df["uuid_brand"]
    mask = (
        # 1. Exact match on gender, article_type, and brand
        ((g == gender) & (a == article_type) & (b == brand))
        |
        # 2. Match on gender and article_type only (brand is unspecified)
        ((g == gender) & (a == article_type) & (b.isnull()))
        |
        # 3. Match on article_type and brand only (gender is unspecified)
        ((g.isnull()) & (a == article_type) & (b == brand))
        |
        # 4. Match on gender and brand only (article_type is unspecified)
        ((g == gender) & (a.isnull()) & (b == brand))
        |
        # 5. Match on article_type only (gender and brand are unspecified)
        ((g.isnull()) & (a == article_type) & (b.isnull()))
        |
        # 6. Match on gender only (article_type and brand are unspecified)
        ((g == gender) & (a.isnull()) & (b.isnull()))
        |
        # 7. Match on brand only (gender and article_type are unspecified)
        ((g.isnull()) & (a.isnull()) & (b == brand))
        |
        # 8. Completely generic rule (wildcard: no gender, article_type, or brand)
        ((g.isnull()) & (a.isnull()) & (b.isnull()))
    )

    matched_rules = rules_df.loc[mask, "rule"].dropna().unique().tolist()
    return matched_rules


def enrich_prompts_for_df(
    df: pd.DataFrame, base_prompt: str, rules_df: pd.DataFrame
) -> pd.DataFrame:
    """
    For each row in df, find all matching rules and append all to base_prompt.
    """
    # Replace empty strings with None to align with rules_df
    df = df.copy()
    df[["uuid_gender", "uuid_article_type", "uuid_brand"]] = df[
        ["uuid_gender", "uuid_article_type", "uuid_brand"]
    ].replace({np.nan: None, "": None})

    def make_prompt(row):
        key = (row["uuid_gender"], row["uuid_article_type"], row["uuid_brand"])
        matched_rules = find_all_matching_rules(key, rules_df)
        env = Environment(
            autoescape=False,
            trim_blocks=True,
            lstrip_blocks=True,
            undefined=StrictUndefined,
        )
        template = env.from_string(base_prompt or "")
        context = {
            "article_type": row["article_type"],
            "rules": matched_rules,
            "has_rules": bool(matched_rules),
        }
        return template.render(**context)

    df["final_prompt"] = df.apply(make_prompt, axis=1)
    return df


def get_mpc_material_composition_mapping() -> list[dict]:
    mpc_map = utils.io.load_json(MPC_LABEL_MATERIAL_GCS_URI)
    mpc_values = mpc_map["results"]

    mappings = []
    for label_material_dict in mpc_values:
        uuid = label_material_dict["uuid"].replace("-", "").lower()
        mapping = {
            "uuid": uuid,
            "name": label_material_dict["name"]["en"].lower(),
        }
        mappings.append(mapping)
    return mappings