import pandas as pd

import utils.care_label_attributes as sut

BASE_PROMPT = """
This is a testing prompt.

Article type: {{ article_type }}

{% if has_rules %}
## Dynamic rules:
{% for r in rules %}
- {{ r }}
{% endfor %}
{% endif %}
"""

SOURCE_DATASET = [
    {
        "uuid_sku": "00914f82d2eb46198ff3d9bd5fe31e02",
        "care_label_image_url": [
            "https://storage.googleapis.com/images-logistik/21kxqsm_care_label_0_large.jpeg",
            "https://storage.googleapis.com/images-logistik/21kxqsm_care_label_1_large.jpeg",
        ],
        "uuid_label_material": "d9a0b586882a4e8489ce36c28fe20457",
        "uuid_size": "919505c2db59420f9eadb489110c8ab6",
        "size_name": "standard",
        "size_unit": "INT",
        "size_value": "M",
        "label_material_names": "Baumwolle",
        "uuid_article_type": "b7bd80e9df194b8f9337f40136176d41",
        "uuid_brand": "f4e600d80cf24b77a9eddf69942c9d8e",
        "uuid_gender": "7f250423c98e4f4f8c804643a80b0ce2",
        "article_type": "t-shirt",
    },
    {
        "uuid_sku": "00e3e030146e47adbca6d3d19e8fdf53",
        "care_label_image_url": [
            "https://storage.googleapis.com/images-logistik/3419373_care_label_0_large.jpeg",
            "https://storage.googleapis.com/images-logistik/3419373_care_label_1_large.jpeg",
        ],
        "uuid_label_material": "d9a0b586882a4e8489ce36c28fe20457",
        "uuid_size": "3e520103bfdd438490c7ec100959c786",
        "size_name": "standard",
        "size_unit": "EU",
        "size_value": "116",
        "label_material_names": "Baumwolle",
        "uuid_article_type": "b7bd80e9df194b8f9337f40136176d41",
        "uuid_brand": "80cd103758ff4137b2d466e57228fd7e",
        "uuid_gender": "24c901e9bfa04b6f9cc05fcab62d09e4",
        "article_type": "t-shirt",
    },
]

RULES_DATASET = [
    {
        "uuid_gender": "7f250423c98e4f4f8c804643a80b0ce2",
        "uuid_article_type": "b7bd80e9df194b8f9337f40136176d41",
        "uuid_brand": None,
        "rule": "I was added via dynamic rules",
    }
]


def test_it_adds_rules_only_to_articles_that_match_criteria():
    df = pd.DataFrame(SOURCE_DATASET)
    rules_df = pd.DataFrame(RULES_DATASET)

    out = sut.enrich_prompts_for_df(df, BASE_PROMPT, rules_df)

    assert "final_prompt" in out.columns
    assert all(
        isinstance(val, str) and val.strip() != "" for val in out["final_prompt"]
    )

    assert "I was added via dynamic rules" in out["final_prompt"][0]
    assert "I was added via dynamic rules" not in out["final_prompt"][1]


def test_it_adds_article_type_to_all_prompts():
    df = pd.DataFrame(SOURCE_DATASET)
    rules_df = pd.DataFrame(RULES_DATASET)

    out = sut.enrich_prompts_for_df(df, BASE_PROMPT, rules_df)

    for prompt in out["final_prompt"]:
        assert "t-shirt" in prompt


def test_backward_compatibility_with_non_templatable_prompts():
    df = pd.DataFrame(SOURCE_DATASET)
    rules_df = pd.DataFrame([])

    out = sut.enrich_prompts_for_df(df, "No template", rules_df)

    assert "final_prompt" in out.columns
    assert all(
        isinstance(val, str) and val.strip() != "" for val in out["final_prompt"]
    )

    want = "No template"
    assert want in out["final_prompt"][0]
    assert want in out["final_prompt"][1]
