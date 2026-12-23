"""Constrained, account-scoped PINGO agent tools.

The initial registry intentionally contains read-only tools only. The agent never
executes model-generated code or turns an unconfirmed suggestion into a write.
"""

from dataclasses import dataclass
from typing import Literal


Risk = Literal["read_only", "reversible", "sensitive", "destructive"]


@dataclass(frozen=True)
class ToolSpec:
    id: str
    description: str
    input_schema: dict[str, object]
    output_schema: dict[str, object]
    required_permission: str
    risk: Risk
    confirmation_required: bool
    timeout_seconds: int
    idempotency: str
    verification: str
    error_handling: str


TOOL_REGISTRY: dict[str, ToolSpec] = {
    "dashboard.read": ToolSpec(
        id="dashboard.read",
        description="Read the signed-in user's priorities, upcoming plans and recent saves.",
        input_schema={"type": "object", "required": ["message"], "properties": {"message": {"type": "string", "minLength": 1, "maxLength": 1000}}},
        output_schema={
            "type": "object", "required": ["message", "sources"],
            "properties": {
                "message": {"type": "string"},
                "sources": {"type": "array", "items": {"type": "object", "required": ["type", "id", "title", "detail"], "properties": {"type": {"type": "string", "enum": ["capture", "reminder", "trip"]}, "id": {"type": "string"}, "title": {"type": "string"}, "detail": {"type": "string"}}}},
            },
        },
        required_permission="pingo.read",
        risk="read_only",
        confirmation_required=False,
        timeout_seconds=5,
        idempotency="read-only; repeated calls do not change data",
        verification="Return only rows fetched with the authenticated owner's id.",
        error_handling="Return the API's normal retryable error response; do not report a result.",
    ),
    "reminders.list": ToolSpec(
        id="reminders.list",
        description="Read the signed-in user's upcoming and overdue reminders.",
        input_schema={"type": "object", "required": ["message"], "properties": {"message": {"type": "string", "minLength": 1, "maxLength": 1000}}},
        output_schema={
            "type": "object", "required": ["message", "sources"],
            "properties": {
                "message": {"type": "string"},
                "sources": {"type": "array", "items": {"type": "object", "required": ["type", "id", "title", "detail"], "properties": {"type": {"type": "string", "enum": ["capture", "reminder", "trip"]}, "id": {"type": "string"}, "title": {"type": "string"}, "detail": {"type": "string"}}}},
            },
        },
        required_permission="pingo.read",
        risk="read_only",
        confirmation_required=False,
        timeout_seconds=5,
        idempotency="read-only; repeated calls do not change data",
        verification="Return only active reminders fetched with the authenticated owner's id.",
        error_handling="Return the API's normal retryable error response; do not report a result.",
    ),
    "memory.search": ToolSpec(
        id="memory.search",
        description="Search saved memories, reminders, trips and bookings belonging to the signed-in user.",
        input_schema={"type": "object", "required": ["message"], "properties": {"message": {"type": "string", "minLength": 1, "maxLength": 1000}}},
        output_schema={
            "type": "object", "required": ["message", "sources"],
            "properties": {
                "message": {"type": "string"},
                "sources": {"type": "array", "items": {"type": "object", "required": ["type", "id", "title", "detail"], "properties": {"type": {"type": "string", "enum": ["capture", "reminder", "trip"]}, "id": {"type": "string"}, "title": {"type": "string"}, "detail": {"type": "string"}}}},
            },
        },
        required_permission="pingo.read",
        risk="read_only",
        confirmation_required=False,
        timeout_seconds=5,
        idempotency="read-only; repeated calls do not change data",
        verification="Use the existing account-scoped PINGO search and return source record identifiers.",
        error_handling="Return the API's normal retryable error response; do not report a result.",
    ),
}


def is_unsupported_write(message: str) -> bool:
    """Keep write requests out of the read-only tool dispatcher."""
    text = " ".join(message.casefold().replace("’", "'").split())
    if any(term in text for term in ("remind me", "mark as paid", "mark paid", "send a message")):
        return True
    actions = ("create", "add", "set up", "schedule", "snooze", "complete", "delete", "remove", "update", "change", "save", "krijo", "shto", "fshij", "ndrysho")
    objects = ("reminder", "payment", "bill", "trip", "memory", "capture", "document", "note", "përkujtes", "perkujtes", "fatur", "udhët", "udhet", "shënim", "shenim")
    return any(action in text for action in actions) and any(item in text for item in objects)


def select_tool(message: str) -> str:
    """Select only a registered read operation using transparent intent rules."""
    text = " ".join(message.casefold().replace("’", "'").split())
    if any(term in text for term in (
        "today", "my day", "organize my day", "what do i have", "what should i",
        "what needs attention", "daily brief", "priorities", "prioritise", "prioritize",
        "sot", "sotë", "sot cka", "sot çka",
    )):
        return "dashboard.read"
    if any(term in text for term in (
        "find ", "search ", "where did i save", "where did i put", "where is my",
        "look for", "gjej ", "ku e ruaj", "ku e kam ruajtur",
    )):
        return "memory.search"
    if any(term in text for term in (
        "reminder", "reminders", "payment", "payments", "bill", "bills", "due",
        "deadline", "deadlines", "expire", "expiration", "passport", "përkujtes",
        "pages", "fatur", "afat", "skadon",
    )):
        return "reminders.list"
    return "memory.search"


def tool_metadata(spec: ToolSpec) -> dict[str, object]:
    return {
        "id": spec.id,
        "description": spec.description,
        "input_schema": spec.input_schema,
        "output_schema": spec.output_schema,
        "required_permission": spec.required_permission,
        "risk": spec.risk,
        "confirmation_required": spec.confirmation_required,
        "timeout_seconds": spec.timeout_seconds,
        "idempotency": spec.idempotency,
        "verification": spec.verification,
        "error_handling": spec.error_handling,
    }
