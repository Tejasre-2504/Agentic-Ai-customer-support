import sys
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

import config  # noqa: F401 — must load .env before route imports

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from middleware.auth import AuthMiddleware
from routes import upload, tickets, routing, analysis, auth_routes, ticket_storage
from services.mock_data import DASHBOARD_STATS

app = FastAPI(title="Agentic AI Customer Service API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(AuthMiddleware)

app.include_router(auth_routes.router, tags=["auth"])
app.include_router(ticket_storage.router, tags=["ticket-storage"])
app.include_router(upload.router, tags=["upload"])
app.include_router(tickets.router, tags=["tickets"])
app.include_router(routing.router, tags=["routing"])
app.include_router(analysis.router, tags=["analysis"])

# Ensure API routes match the frontend's /api/* base path
app.router.prefix = "/api"

@app.get("/")
async def root():
    return {"message": "Agentic AI Customer Service API", "version": "0.1.0"}

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/dashboard")
async def dashboard():
    return DASHBOARD_STATS
