import sqlite3
from contextlib import closing
from pathlib import Path

from app.models import Ticket, TicketPage, TicketStatus


def initialize_database(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path)) as connection, connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                customer TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN ('open', 'in_progress', 'resolved')),
                priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high'))
            )
        """)
        if connection.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]:
            return
        titles = [
            "Cannot export report", "Invoice has the wrong address",
            "Dashboard loads slowly", "Invite email did not arrive",
            "Need help configuring alerts", "Account access request",
        ]
        customers = ["Acorn Labs", "Bluebird Studio", "Cedar Works", "Delta Systems"]
        statuses = ["open", "in_progress", "resolved"]
        priorities = ["low", "medium", "high"]
        connection.executemany(
            "INSERT INTO tickets (id, title, customer, status, priority) VALUES (?, ?, ?, ?, ?)",
            [
                (i + 1, f"{titles[i % len(titles)]} #{i + 1}",
                 customers[i % len(customers)], statuses[i % 3], priorities[(i // 3) % 3])
                for i in range(54)
            ],
        )


def list_tickets(
    path: Path, *, status: TicketStatus | None, page: int, page_size: int
) -> TicketPage:
    where = "WHERE status = ?" if status is not None else ""
    parameters = [status.value] if status is not None else []
    with closing(sqlite3.connect(path)) as connection:
        connection.row_factory = sqlite3.Row
        total = connection.execute(
            f"SELECT COUNT(*) FROM tickets {where}", parameters
        ).fetchone()[0]
        rows = connection.execute(
            f"SELECT id, title, customer, status, priority FROM tickets {where} "
            "ORDER BY id LIMIT ? OFFSET ?",
            [*parameters, page_size, (page - 1) * page_size],
        ).fetchall()
    return TicketPage(
        items=[Ticket.model_validate(dict(row)) for row in rows],
        total=total, page=page, page_size=page_size,
    )
