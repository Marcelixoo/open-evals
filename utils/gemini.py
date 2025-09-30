import configuration

import utils.console

SYSTEM_INSTRUCTION = """
You will be given one or more images of clothing labels. These labels may include care instructions, 
brand information, size details, material composition, and other relevant information. 
Your task is to analyze all provided images and extract the requested information.
"""


def get_headers() -> dict:
    access_token = utils.console.run('gcloud auth print-access-token')[1].split('\n')[0]
    # access_token = "someaccesstoken"
    headers = {"Content-Type": "application/json", "charset": "utf-8", "Authorization": f"Bearer {access_token}"}
    return headers
    
    
def get_safety_settings() -> list[dict]:
    return [
        {
            "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            "threshold": "BLOCK_NONE"
        },
        {
            "category": "HARM_CATEGORY_HATE_SPEECH",
            "threshold": "BLOCK_LOW_AND_ABOVE"
        },
        {
            "category": "HARM_CATEGORY_HARASSMENT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
            "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
            "threshold": "BLOCK_ONLY_HIGH"
        }
    ]


def image_template_gemini(image_url: str) -> dict:
    return {
        "fileData": {
            "mimeType": "image/png",
            "fileUri": image_url
        }
    }


def text_template_gemini(prompt: str, system_instruction: str = None) -> dict:
    system_instruction = system_instruction or SYSTEM_INSTRUCTION
    prompt = f"{system_instruction}\n{prompt}"
    return {"text": prompt}


def get_gemini_url(model_name: str, region: str) -> str:
    project_id = configuration.RUNTIME_CONFIG["PROJECT_ID"]
    return f"https://{region}-aiplatform.googleapis.com/v1/projects/{project_id}/locations/{region}/publishers/google/models/{model_name}:generateContent"


    gcloud auth activate-service-account SERVICE_ACCOUNT@momox-ml-dev.iam.gserviceaccount.com \
  --key-file=key.json
gcloud config set project momox-ml-dev


def compose_multimodal_content(
    image_urls: list,
    prompt: str,
    system_instruction: str = None
) -> list:
    """Compose multimodal content for Gemini API."""
    image_parts = [image_template_gemini(image_url) for image_url in image_urls]
    text_part = [text_template_gemini(prompt, system_instruction=system_instruction)]
    contents = {
        "role": "user",
        "parts": image_parts + text_part
    }
    return [contents]


def get_request_template() -> dict:
    """Get the request template for REST Gemini API."""
    return {
        "contents": [],
        "generationConfig": {},
        "safetySettings": get_safety_settings(),
    }