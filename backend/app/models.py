from enum import StrEnum

from pydantic import BaseModel


class TicketStatus(StrEnum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"


class TicketPriority(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Ticket(BaseModel):
    id: int
    title: str
    customer: str
    status: TicketStatus
    priority: TicketPriority


class TicketPage(BaseModel):
    items: list[Ticket]
    total: int
    page: int
    page_size: int
