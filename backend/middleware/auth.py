from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from services.auth import verify_token

PUBLIC_PATHS = {"/", "/health", "/login", "/docs", "/openapi.json", "/redoc"}


class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        path = request.url.path.rstrip("/") or "/"
        if request.method == "OPTIONS" or path in PUBLIC_PATHS:
            return await call_next(request)

        auth = request.headers.get("Authorization", "")
        token = auth.replace("Bearer ", "").strip()
        if not verify_token(token):
            return JSONResponse(status_code=401, content={"detail": "Unauthorized"})

        return await call_next(request)
