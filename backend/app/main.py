from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, Query

from app.database import initialize_database, list_tickets
from app.models import TicketPage, TicketStatus


def create_app(database_path: Path | None = None) -> FastAPI:
    path = (
        database_path
        if database_path is not None
        else Path(__file__).resolve().parents[1] / "data" / "tickets.sqlite3"
    )

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        initialize_database(path)
        yield

    application = FastAPI(title="Ticket Desk API", lifespan=lifespan)

    @application.get("/api/tickets", response_model=TicketPage)
    def get_tickets(
        status: TicketStatus | None = None,
        page: Annotated[int, Query(ge=1)] = 1,
        page_size: Annotated[int, Query(ge=1, le=100)] = 10,
    ) -> TicketPage:
        return list_tickets(path, status=status, page=page, page_size=page_size)

    return application


app = create_app()
