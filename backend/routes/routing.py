from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.mock_data import ROUTE_STATUS

router = APIRouter()


class RouteIssueRequest(BaseModel):
    customer_name: str = Field(default="Unknown")
    issue_type: str = Field(default="other")

    urgency: str = Field(default="medium")
    product_or_service: str = Field(default="Not specified")
    summary: str = Field(default="")
    confidence_score: float = Field(default=0.5, ge=0.0, le=1.0)


def _normalize_inputs(body: RouteIssueRequest) -> dict:
    urgency = str(body.urgency or "medium").lower().strip()
    if urgency not in ("low", "medium", "high"):
        urgency = "medium"

    issue_type = str(body.issue_type or "other").lower().strip()
    if not issue_type:
        issue_type = "other"

    try:
        confidence = float(body.confidence_score)
    except (TypeError, ValueError):
        confidence = 0.5
    confidence = max(0.0, min(1.0, confidence))

    return {
        "customer_name": str(body.customer_name or "Unknown").strip() or "Unknown",
        "issue_type": issue_type,
        "urgency": urgency,
        "product_or_service": str(body.product_or_service or "Not specified").strip() or "Not specified",
        "summary": str(body.summary or "").strip(),
        "confidence_score": confidence,
    }


def _priority_from_urgency_and_confidence(urgency: str, confidence: float) -> tuple[str, str]:
    # Base mapping from urgency, then slightly adjust based on extraction confidence.
    # Demo-focused, deterministic, lightweight.
    if urgency == "low":
        base = "Low"
    elif urgency == "high":
        base = "High"
    else:
        base = "Medium"

    # If confidence is low but urgency is high, keep High (don't over-escalate).
    # If confidence is high, allow Critical only for high urgency.
    if urgency == "high" and confidence >= 0.86:
        return "Critical", "High urgency with strong confidence"

    return base, f"Urgency={urgency}, confidence={round(confidence, 2)}"


def _department_from_issue(issue_type: str) -> tuple[str, str]:
    # Map issue types (from existing AI analysis) to the requested departments.
    issue_type = (issue_type or "other").lower().strip()

    if issue_type in ("billing", "refund", "account"):
        return "Billing", f"issue_type={issue_type} mapped to Billing"

    if issue_type in ("technical", "account", "shipping"):
        # Note: "account" is ambiguous, but for demo we bias technical routing.
        return "Technical Support", f"issue_type={issue_type} mapped to Technical Support"

    if issue_type == "complaint":
        return "Complaints", "issue_type=complaint mapped to Complaints"

    if issue_type in ("sales", "other"):
        return "General Inquiry", f"issue_type={issue_type} mapped to General Inquiry"

    # Default fallthrough for any other types.
    if issue_type in ("shipping",):
        return "Product Support", "issue_type=shipping mapped to Product Support"

    return "Product Support", f"issue_type={issue_type} mapped to Product Support"


@router.get("/route-status")
async def get_route_status():
    return {"routes": ROUTE_STATUS, "count": len(ROUTE_STATUS)}


@router.post("/route-issue")
async def route_issue(body: RouteIssueRequest):
    normalized = _normalize_inputs(body)

    department, dept_reason = _department_from_issue(normalized["issue_type"])
    priority, priority_reason = _priority_from_urgency_and_confidence(
        normalized["urgency"], normalized["confidence_score"]
    )

    routing_reason = (
        f"{dept_reason}; {priority_reason}. "
        f"Product/Service: {normalized['product_or_service']}. Summary: {normalized['summary'][:120]}"
        if normalized["summary"]
        else f"{dept_reason}; {priority_reason}. Product/Service: {normalized['product_or_service']}"
    )

    # Light validation: never return empty department/priority.

    if not department:
        raise HTTPException(400, "Could not determine department")

    return {
        "department": department,
        "priority": priority,
        "routing_reason": routing_reason,
        "routing_status": "routed",
        "confidence_score": round(normalized["confidence_score"], 2),
    }


