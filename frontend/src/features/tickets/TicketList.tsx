import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { fetchTickets, statuses, type TicketStatus } from '../../api/tickets';

const statusLabels: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

export function TicketList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const status = statuses.find((value) => value === rawStatus);
  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isSafeInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const filters = { status, page };
  const query = useQuery({
    queryKey: ['tickets', filters],
    queryFn: ({ signal }) => fetchTickets(filters, signal),
  });

  function changeStatus(value: string) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set('status', value);
      else next.delete('status');
      next.delete('page');
      return next;
    });
  }

  function changePage(nextPage: number) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (nextPage === 1) next.delete('page');
      else next.set('page', String(nextPage));
      return next;
    });
  }

  const data = query.data;
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <main>
      <header>
        <p className="eyebrow">CUSTOMER SUPPORT</p>
        <h1>Ticket Desk</h1>
        <p>Track customer requests and keep work moving.</p>
      </header>
      <section aria-label="Tickets" className="panel">
        <div className="toolbar">
          <label>
            Status
            <select value={status ?? ''} onChange={(event) => changeStatus(event.target.value)}>
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>{statusLabels[value]}</option>
              ))}
            </select>
          </label>
          {data && <span className="count">{data.total} tickets</span>}
        </div>

        {query.isPending && <p role="status">Loading tickets…</p>}
        {query.isError && (
          <div role="alert">
            <p>{query.error.message}</p>
            <button onClick={() => void query.refetch()}>Try again</button>
          </div>
        )}
        {data && (
          <>
            <div className="table-scroll">
              <table>
                <caption className="sr-only">Customer support tickets</caption>
                <thead>
                  <tr><th scope="col">Ticket</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col">Priority</th></tr>
                </thead>
                <tbody>
                  {data.items.map((ticket) => (
                    <tr key={ticket.id}>
                      <td><span className="ticket-id">#{ticket.id}</span> {ticket.title}</td>
                      <td>{ticket.customer}</td>
                      <td><span className={`badge status-${ticket.status}`}>{statusLabels[ticket.status]}</span></td>
                      <td><span className={`badge priority-${ticket.priority}`}>{ticket.priority}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.items.length === 0 && <p>No tickets found.</p>}
            <nav aria-label="Ticket pagination" className="pagination">
              <button disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</button>
              <span>Page {page} of {pageCount}</span>
              <button disabled={page >= pageCount} onClick={() => changePage(page + 1)}>Next</button>
            </nav>
          </>
        )}
      </section>
    </main>
  );
}
