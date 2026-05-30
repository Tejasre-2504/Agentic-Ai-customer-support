from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.auth import authenticate

router = APIRouter()


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
async def login(body: LoginRequest):
    token = authenticate(body.username.strip(), body.password)
    if not token:
        raise HTTPException(401, "Invalid username or password")
    return {"token": token, "username": body.username.strip()}
