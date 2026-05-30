from fastapi import APIRouter, Query

from services.mock_data import TICKETS

router = APIRouter()

@router.get("/tickets")
async def get_tickets(status: str | None = Query(None)):
    if status:
        filtered = [t for t in TICKETS if t["status"] == status]
        return {"tickets": filtered, "count": len(filtered)}
    return {"tickets": TICKETS, "count": len(TICKETS)}

@router.get("/tickets/{ticket_id}")
async def get_ticket(ticket_id: str):
    ticket = next((t for t in TICKETS if t["id"] == ticket_id), None)
    if not ticket:
        return {"error": "Ticket not found"}
    return ticket
