import json
import re

import config
from services.groq_client import get_groq_client

SYSTEM_PROMPT = """You extract structured data from customer service call transcripts.

Rules:
- customer_name: Full name if the caller states it ("I'm John Smith", "my name is Jane"). Title case. Use "Unknown" if never stated.
- issue_type: One of: billing, technical, shipping, refund, account, sales, complaint, other
- urgency: low, medium, or high (high = angry tone, money at risk, outage, safety, or repeated failed attempts)
- product_or_service: Specific product, plan, or order mentioned; else "Not specified"
- summary: 1-2 clear sentences on the problem and what the customer wants
- confidence_score: 0.0 to 1.0 for overall extraction quality

Respond with ONLY valid JSON using exactly these keys:
customer_name, issue_type, urgency, product_or_service, summary, confidence_score"""


def _normalize(data: dict) -> dict:
    urgency = str(data.get("urgency", "medium")).lower().strip()
    if urgency not in ("low", "medium", "high"):
        urgency = "medium"

    try:
        confidence = float(data.get("confidence_score", 0.5))
    except (TypeError, ValueError):
        confidence = 0.5
    confidence = max(0.0, min(1.0, confidence))

    name = str(data.get("customer_name", "Unknown")).strip() or "Unknown"
    if name.lower() in ("unknown", "n/a", "not mentioned", "none"):
        name = "Unknown"

    return {
        "customer_name": name,
        "issue_type": str(data.get("issue_type", "other")).lower().strip() or "other",
        "urgency": urgency,
        "product_or_service": str(data.get("product_or_service", "Not specified")).strip() or "Not specified",
        "summary": str(data.get("summary", "")).strip(),
        "confidence_score": round(confidence, 2),
    }


def analyze_transcript(transcript: str) -> dict:
    client = get_groq_client()
    response = client.chat.completions.create(
        model=config.get_groq_model(),
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Transcript:\n{transcript.strip()}"},
        ],
        response_format={"type": "json_object"},
        temperature=0.1,
    )
    raw = response.choices[0].message.content or "{}"
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not match:
            raise ValueError("Model returned invalid JSON") from None
        parsed = json.loads(match.group())
    return _normalize(parsed)
