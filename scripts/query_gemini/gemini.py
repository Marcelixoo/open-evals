from scripts.query_gemini import console

SYSTEM_INSTRUCTION = """
You will be given one or more images of clothing labels. These labels may include care instructions, 
brand information, size details, material composition, and other relevant information. 
Your task is to analyze all provided images and extract the requested information.
"""


def get_headers() -> dict:
    access_token = console.run("gcloud auth print-access-token")[1].split("\n")[0]
    headers = {"Content-Type": "application/json", "charset": "utf-8"}
    headers["Authorization"] = f"Bearer {access_token}"
    return headers


def get_safety_settings() -> list[dict]:
    return [
        {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
        {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_LOW_AND_ABOVE"},
        {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
        {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_ONLY_HIGH"},
    ]


def image_template_gemini(image_url: str) -> dict:
    return {"fileData": {"mimeType": "image/png", "fileUri": image_url}}


def text_template_gemini(prompt: str, system_instruction: str = None) -> dict:
    system_instruction = system_instruction or SYSTEM_INSTRUCTION
    prompt = f"{system_instruction}\n{prompt}"
    return {"text": prompt}


def get_gemini_url(model_name: str, region: str, project_id: str) -> str:
    return f"https://{region}-aiplatform.googleapis.com/v1/projects/{project_id}/locations/{region}/publishers/google/models/{model_name}:generateContent"


def compose_multimodal_content(
    image_urls: list, prompt: str, system_instruction: str = None
) -> list:
    """Compose multimodal content for Gemini API."""
    # system_image_parts = [image_template_gemini(image_url) for image_url in image_urls]
    # system_text_part = [
    #     text_template_gemini(prompt, system_instruction=system_instruction)
    # ]
    # system_content = {"role": "system", "parts": system_image_parts + system_text_part}

    image_parts = [image_template_gemini(image_url) for image_url in image_urls]
    text_part = [text_template_gemini(prompt, system_instruction=system_instruction)]
    user_content = {"role": "user", "parts": image_parts + text_part}

    return [user_content]


def get_request_template() -> dict:
    """Get the request template for REST Gemini API."""
    return {
        "contents": [],
        "generationConfig": {},
        "safetySettings": get_safety_settings(),
    }
