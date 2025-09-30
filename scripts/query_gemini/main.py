import os
import logging

from enum import Enum
from typing import List, Optional

from openai import OpenAI
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

from scripts.query_gemini import gemini, handler, data_structures

logging.basicConfig(level=logging.INFO)
_LOG = logging.getLogger(__name__)

OPENAI_MODEL_NAME = "gpt-5-nano"


class GeminiModelsEnum(str, Enum):
    GEMINI_FLASH = "gemini-1.5-flash"
    GEMINI_FLASH_LITE = "gemini-2.0-flash-lite"
    GEMINI_2_5_PRO = "gemini-2.5-pro"
    GEMINI_1_5_PRO = "gemini-1.5-pro"
    GPT_MINI = "gpt-4.1-mini"
    GPT_NANO = OPENAI_MODEL_NAME


class PredictRequest(BaseModel):
    article_id: str
    image_urls: List[HttpUrl]
    prompt: str
    model_name: Optional[GeminiModelsEnum] = GeminiModelsEnum.GEMINI_FLASH_LITE


app = FastAPI(
    title="Gemini Prediction API",
    version="1.0.0",
    description="FastAPI server for Gemini multimodal predictions",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

openaiclient = None


@app.on_event("startup")
async def connect():
    global openaiclient
    openaiclient = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


@app.post("/predict")
async def predict(payload: PredictRequest):
    """
    Prompts Gemini with a given set of pictures and prompt.
    """
    sample = {
        "article_id": payload.article_id,
        "care_label_image_url": [str(url) for url in payload.image_urls],
        "model_name": payload.model_name.value,
    }

    if payload.model_name.startswith("gpt"):
        return extract(payload)

    try:
        gemini_url = gemini.get_gemini_url(
            model_name=sample["model_name"],
            region="europe-west4",
            project_id="momox-ml-dev",
        )
        headers = gemini.get_headers()
        request_json = gemini.get_request_template()
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error preparing Gemini request: {e}"
        ) from e

    try:
        response = handler.request_prediction(
            sample=sample,
            prompt=payload.prompt,
            request_json=request_json,
            gemini_url=gemini_url,
            headers=headers,
        )
        return response
    except Exception as e:
        _LOG.error(f"Prediction failed: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed. {e}") from e


# @app.post("/extract")
# async def extract(payload: PredictRequest):
def extract(payload: PredictRequest):
    if not payload.image_urls:
        raise HTTPException(400, "image_urls cannot be empty")

    sample = {
        "article_id": payload.article_id,
        "care_label_image_url": [str(url) for url in payload.image_urls],
        "model_name": payload.model_name.value,
    }

    images = [
        {"type": "input_image", "image_url": url, "detail": "low"}
        for url in sample["care_label_image_url"]
    ]
    content = [{"type": "input_text", "text": payload.prompt}]
    content.extend(images)
    print(content)
    response = openaiclient.responses.create(
        model=payload.model_name.value,
        input=[
            {
                "role": "user",
                "content": content,
            }
        ],
    )

    print(response)

    output = data_structures.parse_api_content(response.output_text)

    print(output)
    output["model_name"] = payload.model_name.value
    return output

    # response = client.responses.create(
    #     model="gpt-5", input="Write a short bedtime story about a unicorn."
    # )

    # print(response.output_text)
