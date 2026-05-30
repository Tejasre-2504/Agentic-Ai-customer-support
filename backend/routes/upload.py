import asyncio
import os
import tempfile
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from config import ALLOWED_EXTENSIONS, MAX_AUDIO_BYTES
from services.transcription import transcribe_audio

router = APIRouter()

@router.post("/upload-audio")
async def upload_audio(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(400, "Filename required")

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported format. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}")

    content = await file.read()
    if len(content) > MAX_AUDIO_BYTES:
        raise HTTPException(413, f"File exceeds {MAX_AUDIO_BYTES // (1024 * 1024)}MB limit")
    if not content:
        raise HTTPException(400, "Empty file")

    suffix = ext or ".wav"
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    try:
        tmp.write(content)
        tmp.close()
        transcription = await asyncio.to_thread(transcribe_audio, tmp.name)
    except Exception as e:
        raise HTTPException(500, f"Transcription failed: {e}") from e
    finally:
        os.unlink(tmp.name)

    return {
        "success": True,
        "filename": file.filename,
        "content_type": file.content_type,
        "message": "Transcription complete",
        **transcription,
    }
