import config

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.analysis import analyze_transcript

router = APIRouter()


class AnalyzeRequest(BaseModel):
    transcript: str = Field(..., min_length=1, max_length=50000)


@router.post("/analyze-transcript")
async def analyze(body: AnalyzeRequest):
    if not config.get_groq_api_key():
        raise HTTPException(503, "GROQ_API_KEY is not set")
    try:
        result = analyze_transcript(body.transcript)
    except ValueError as e:
        raise HTTPException(503, str(e)) from e
    except Exception as e:
        raise HTTPException(502, f"Analysis failed: {e}") from e
    return {"success": True, **result}
