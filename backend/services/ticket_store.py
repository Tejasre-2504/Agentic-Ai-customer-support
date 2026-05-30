import json
from datetime import datetime, timezone
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
TICKETS_FILE = DATA_DIR / "tickets.json"


def _load() -> list:
    if not TICKETS_FILE.exists():
        return []
    with open(TICKETS_FILE, encoding="utf-8") as f:
        return json.load(f)


def _save(tickets: list) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with open(TICKETS_FILE, "w", encoding="utf-8") as f:
        json.dump(tickets, f, indent=2)


def create_ticket(transcript: str, analysis: dict, routing: dict, status: str) -> dict:
    tickets = _load()
    ticket_id = f"TKT-{1000 + len(tickets) + 1}"
    ticket = {
        "id": ticket_id,
        "transcript": transcript,
        "analysis": analysis,
        "routing": routing,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": status if status in ("Pending", "Routed") else "Pending",
    }
    tickets.insert(0, ticket)
    _save(tickets)
    return ticket


def get_tickets() -> list:
    return _load()
