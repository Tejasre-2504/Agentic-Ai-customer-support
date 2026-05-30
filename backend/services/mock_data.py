TICKETS = [
    {"id": "TKT-1001", "customer": "Jane Cooper", "subject": "Billing discrepancy", "priority": "high", "status": "open", "department": "Billing"},
    {"id": "TKT-1002", "customer": "Robert Fox", "subject": "Login issues", "priority": "medium", "status": "in_progress", "department": "Technical"},
    {"id": "TKT-1003", "customer": "Esther Howard", "subject": "Refund request", "priority": "low", "status": "resolved", "department": "Billing"},
    {"id": "TKT-1004", "customer": "Cameron Williamson", "subject": "Product not delivered", "priority": "high", "status": "open", "department": "Logistics"},
    {"id": "TKT-1005", "customer": "Brooklyn Simmons", "subject": "Account upgrade", "priority": "medium", "status": "pending", "department": "Sales"},
]

ROUTE_STATUS = [
    {"ticket_id": "TKT-1001", "intent": "billing_inquiry", "confidence": 0.94, "routed_to": "Billing", "status": "routed"},
    {"ticket_id": "TKT-1002", "intent": "technical_support", "confidence": 0.88, "routed_to": "Technical", "status": "routed"},
    {"ticket_id": "TKT-1004", "intent": "shipping_delay", "confidence": 0.91, "routed_to": "Logistics", "status": "routed"},
    {"ticket_id": "TKT-1005", "intent": "sales_inquiry", "confidence": 0.76, "routed_to": "Sales", "status": "pending_review"},
]

DASHBOARD_STATS = {
    "total_tickets": 128,
    "open_tickets": 34,
    "resolved_today": 12,
    "avg_response_time": "2.4h",
    "routing_accuracy": "94%",
}
