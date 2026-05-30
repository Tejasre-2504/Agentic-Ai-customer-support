import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent


def load_environment() -> None:
    for env_file in (BASE_DIR / ".env", BASE_DIR.parent / ".env"):
        if env_file.is_file():
            load_dotenv(dotenv_path=env_file, encoding="utf-8", override=True)
            return


def _env(name: str, default: str = "") -> str:
    value = os.environ.get(name, os.getenv(name, default))
    return str(value or default).strip().strip('"').strip("'")


def get_groq_api_key() -> str:
    load_environment()
    return _env("GROQ_API_KEY")


def get_groq_model() -> str:
    load_environment()
    return _env("GROQ_MODEL", "llama-3.3-70b-versatile")


def __getattr__(name: str):
    if name == "GROQ_API_KEY":
        return get_groq_api_key()
    if name == "GROQ_MODEL":
        return get_groq_model()
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")


load_environment()

MAX_AUDIO_BYTES = int(_env("MAX_AUDIO_BYTES", str(25 * 1024 * 1024)))
ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".ogg", ".webm", ".flac", ".mp4", ".mpeg"}
