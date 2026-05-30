import os
from functools import lru_cache
from subprocess import CalledProcessError, run

import numpy as np
import whisper
import whisper.audio as whisper_audio

FFMPEG_EXE = os.getenv("FFMPEG_PATH", r"C:\ffmpeg\bin\ffmpeg.exe")

def _configure_ffmpeg():
    if not os.path.isfile(FFMPEG_EXE):
        raise FileNotFoundError(f"FFmpeg not found at {FFMPEG_EXE}")
    ffmpeg_dir = os.path.dirname(FFMPEG_EXE)
    path = os.environ.get("PATH", "")
    if ffmpeg_dir.casefold() not in path.casefold():
        os.environ["PATH"] = ffmpeg_dir + os.pathsep + path

    def load_audio(file: str, sr: int = whisper_audio.SAMPLE_RATE):
        cmd = [
            FFMPEG_EXE,
            "-nostdin",
            "-threads", "0",
            "-i", file,
            "-f", "s16le",
            "-ac", "1",
            "-acodec", "pcm_s16le",
            "-ar", str(sr),
            "-",
        ]
        try:
            out = run(cmd, capture_output=True, check=True).stdout
        except CalledProcessError as e:
            raise RuntimeError(f"Failed to load audio: {e.stderr.decode()}") from e
        return np.frombuffer(out, np.int16).flatten().astype(np.float32) / 32768.0

    whisper_audio.load_audio = load_audio

_configure_ffmpeg()

MODEL_NAME = os.getenv("WHISPER_MODEL", "base")

@lru_cache(maxsize=1)
def _get_model():
    return whisper.load_model(MODEL_NAME)

def transcribe_audio(file_path: str) -> dict:
    result = _get_model().transcribe(file_path)
    segments = result.get("segments") or []
    duration = segments[-1]["end"] if segments else 0.0
    return {
        "transcript": result["text"].strip(),
        "language": result.get("language", "unknown"),
        "duration_seconds": round(duration, 2),
        "segments": [
            {"start": s["start"], "end": s["end"], "text": s["text"].strip()}
            for s in segments
        ],
    }
