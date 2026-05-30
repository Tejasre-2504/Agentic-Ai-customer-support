from fastapi import Header, HTTPException

from services.auth import verify_token


def require_auth(authorization: str | None = Header(None)) -> str:
    token = (authorization or "").replace("Bearer ", "").strip()
    if not verify_token(token):
        raise HTTPException(401, "Unauthorized")
    return token
