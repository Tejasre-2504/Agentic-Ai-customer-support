from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from dependencies import require_auth
from services import ticket_store

router = APIRouter()


class CreateTicketRequest(BaseModel):
    transcript: str = Field(..., min_length=1)
    analysis: dict = Field(default_factory=dict)
    routing: dict = Field(default_factory=dict)
    status: str = Field(default="Pending")


@router.post("/create-ticket")
async def create_ticket(body: CreateTicketRequest, _: str = Depends(require_auth)):
    status = body.status if body.status in ("Pending", "Routed") else "Pending"
    if body.routing and status == "Pending":
        status = "Routed"
    ticket = ticket_store.create_ticket(
        transcript=body.transcript,
        analysis=body.analysis,
        routing=body.routing,
        status=status,
    )
    return {"success": True, "ticket": ticket}


@router.get("/get-tickets")
async def get_tickets(_: str = Depends(require_auth)):
    tickets = ticket_store.get_tickets()
    return {"tickets": tickets, "count": len(tickets)}
