from google.cloud import bigquery

import configuration

TABLE_ID = "momox-ml-build.fashion_care_label.size_corrections"
SIZE_CORRECTIONS_SCHEMA = [
    bigquery.SchemaField(
        "uuid_sku",
        "STRING",
        mode="NULLABLE",
        description="Unique identifier for the SKU",
    ),
    bigquery.SchemaField(
        "uuid_size", "STRING", mode="NULLABLE", description="Corrected size UUID"
    ),
]
SIZE_CORRECTIONS = [
    {
        "uuid_sku": "754ccfd72b404a58a4cceb0845400946",
        "uuid_size": "ef734bfd-aba7-43a2-9f5b-cd373235a202",
    },
    {"uuid_sku": "7f1c76aa93124646ad323311bfca39c9", "uuid_size": ""},
    {
        "uuid_sku": "b0f27575f0b0465da2ce1638616e0202",
        "uuid_size": "aefe3297-36aa-4ca3-8d3a-9f1570671226",
    },
    {
        "uuid_sku": "c065220b20b3403191fb1c02f1fcebee",
        "uuid_size": "251ec74a-871e-421d-ae8d-50608dd97d20",
    },
    {
        "uuid_sku": "5626a4560a0841e69c71b887c4b43aad",
        "uuid_size": "919505c2-db59-420f-9ead-b489110c8ab6",
    },
]


def ensure_table_exists(client: bigquery.Client, table_id: str):
    try:
        client.get_table(table_id)
        print(f"Table '{TABLE_ID}' already exists.")
    except Exception:
        print(f"Table '{TABLE_ID}' not found. Creating...")
        table = bigquery.Table(table_id, schema=SIZE_CORRECTIONS_SCHEMA)
        client.create_table(table)
        print(f"Table '{TABLE_ID}' created.")


def insert_size_corrections(client: bigquery.Client, table_id: str):
    errors = client.insert_rows_json(table_id, SIZE_CORRECTIONS)
    if errors:
        print("Failed to insert some rows:")
        for error in errors:
            print(error)
    else:
        print(f"Successfully inserted {len(SIZE_CORRECTIONS)} entries.")


def main():
    client = bigquery.Client(project=configuration.RUNTIME_CONFIG["PROJECT_ID"])
    ensure_table_exists(client, TABLE_ID)
    insert_size_corrections(client, TABLE_ID)


if __name__ == "__main__":
    main()
