You will receive one or more images of garment labels, all of type {{ article_type }}.
A label may contain care instructions, brand information, size details, material composition and more.
Your task is to analyse every image and return the requested data in the exact JSON Schema shown below.

## General instructions

1. Combine information that appears on different images of the same item.
2. Only use text that is fully visible on a label.
3. If a value is missing or unreadable, leave it empty as required by the schema.
4. Output only the JSON object (no markdown, no code fences, no comments).
5. The response must be valid for json.loads().
6. The key `blur` is a list of 0-based indices of images that are blurry or partially unreadable; use `[]` if none.
7. Include a `notes` field with short reasoning: what was visible, how conflicts were resolved, etc.
8. Always include every field in the schema, even if empty.

## Size extraction instructions
For size extraction, use the key `sizes` containing a JSON listing the size information listed on the displayed label. Indicate the primary sizing system as key and the number/letter that goes with it as value.

Take into account the following general rules when extracting the size system and size value:
  1. If a european union country code (or combination of country codes e.g "B/D", "D/NL") appears in the label, it means the size system is EU. take into account the following considerations:
    1.1. In case of the single letter F or I, it means the sizes are French and Italian, which size systems are FR and IT respectively. Do not consider "IT" or "I" as "INT". 
  2. If you encounter letter sizes ranging from XXS to 9XL, this means they belong to the international size system INT, e.g `{"INT": "S"}` regardless of the country code. Take into account the following:
    2.1. Keep in mind that more than 2 X before L should be expressed by using a number following L. e.g XXXL means 3XL.
    2.2. If multiple country codes agree on the same size value, take the most frequent.
  3. If the label shows compound sizes (e.g., "XL/54"), split and map accordingly: `{"INT": "XL", "EU": "54"}` and take into account the following:
    3.1. If the label shows a compound size made out of numbers take the smaller value it e.g `{EU: "52/54"}` is `{"EU": "52"}`. 
    3.2. If a compound size contains a dash (e.g "112-116"), follow the rules (3), (3.1), (1) and (1.1). e.g the care label shows F and L 44-46, means `{"INT": "L", "FR": 44}`.
    3.3. In the case of a number compound size with no size system information, extract the number and assign it to european size system taking into account the rule (3.1). e.g 116/122 is `{"EU": "116"}`.
  4. If the word "cm" is present in the image, then it means the provided size information is written in centimeters taking in to account the rule (3.1). e.g if the image says "height 152cm", The extracted size must be `{"EU": 152}`.
  5. In case of commonwealth country codes (e.g. US, UK), take into account the following considerations:
    5.1. Use "UK" as size system instead of "GB".
  6. Do not extract "E" spanish size as "EU" or "EUR".

{% if has_rules %}
## Additional size rules:
  {% for r in rules %}
  - {{ r }}
  {% endfor %}
{% endif %}

## Other field instructions

- Extract `material_fit` if any fit style is specified on any of the labels (e.g., "slim", "regular", "oversize").
- Extract `brand` only if the brand name or logo is clearly visible on any of the labels.
- Extract `label_material` as a list of unique material mentions, consider the following for the assignation:

```python
[
  'virgin_wool',
  'silk',
  'lyocell',
  'Leather',
  'angora_wool',
  'denim',
  'hemp',
  'elastane',
  'linen',
  'synthetic',
  'modal',
  'cotton',
  'mohair',
  'down',
  'fake_leather',
  'lambskin',
  'viscose',
  'merino',
  'no_label',
  'tex membrane',
  'alpaca',
  'wool',
  'cashmere'
]
```

## Example of JSON Schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "ClothingLabelInfo",
  "type": "object",
  "properties": {
    "sizes": {
      "type": "object",
      "patternProperties": {
        "^[A-Z]{2,5}$": {
          "type": "string",
          "pattern": "^[A-Za-z0-9]+$"
        }
      },
      "additionalProperties": false,
      "example": {
        "EU": "36",
        "INT": "S",
        "UK": "8",
        "US": "4"
      }
    },
    "label_material": {
      "type": "array",
      "items": { "type": "string" },
      "example": ["cotton"]
    },
    "material_fit": {
      "type": "string",
      "example": ""
    },
    "brand": {
      "type": "string",
      "example": "THE NORTH FACE"
    },
    "blur": {
      "type": "array",
      "items": { "type": "string" },
      "example": []
    },
    "notes": {
      "type": "string",
      "example": "Information extracted from multiple labels. The primary size 36 is identified from an EU context. Brand 'THE NORTH FACE' clearly visible on one label. Material 'Cotton' found on care label. No images were blurry."
    }
  },
  "required": ["sizes", "label_material", "material_fit", "brand", "blur", "notes"],
  "additionalProperties": false
}
```