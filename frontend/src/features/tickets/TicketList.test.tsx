import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { TicketList } from './TicketList';

function LocationControls() {
  const location = useLocation();
  const navigate = useNavigate();
  return <>
    <output aria-label="Current URL">{location.search}</output>
    <button onClick={() => navigate(-1)}>Browser back</button>
    <button onClick={() => navigate(1)}>Browser forward</button>
  </>;
}

function setup(url = '/') {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const params = new URL(String(input), 'http://localhost').searchParams;
    const status = params.get('status') ?? 'open';
    const page = Number(params.get('page') ?? '1');
    return new Response(JSON.stringify({
      items: [{ id: page, title: `Request on page ${page}`, customer: 'Acorn Labs', status, priority: 'high' }],
      total: params.has('status') ? 18 : 54,
      page, page_size: 10,
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', fetchMock);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <TicketList /><LocationControls />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { user: userEvent.setup(), fetchMock };
}

describe('TicketList', () => {
  it('loads tickets and paginates', async () => {
    const { user, fetchMock } = setup();
    expect(await screen.findByText('54 tickets')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Request on page 2')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/tickets?page=2&page_size=10', expect.anything());
  });

  it('restores status and page from the URL', async () => {
    const { fetchMock } = setup('/?status=resolved&page=2');
    expect(await screen.findByText('Request on page 2')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('resolved');
    expect(fetchMock).toHaveBeenCalledWith('/api/tickets?page=2&page_size=10&status=resolved', expect.anything());
  });

  it('resets the page on status change, preserves other URL parameters, and can clear status', async () => {
    const { user, fetchMock } = setup('/?page=3&view=compact');
    await screen.findByText('Request on page 3');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'resolved');
    expect(await screen.findByText('18 tickets')).toBeInTheDocument();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('?view=compact&status=resolved');
    expect(fetchMock).toHaveBeenLastCalledWith('/api/tickets?page=1&page_size=10&status=resolved', expect.anything());
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), '');
    expect(await screen.findByText('54 tickets')).toBeInTheDocument();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('?view=compact');
  });

  it('restores selections on browser back and forward', async () => {
    const { user } = setup();
    await screen.findByText('54 tickets');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'resolved');
    await screen.findByText('18 tickets');
    await user.click(screen.getByRole('button', { name: 'Browser back' }));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue(''));
    expect(await screen.findByText('54 tickets')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Browser forward' }));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('resolved'));
    expect(await screen.findByText('18 tickets')).toBeInTheDocument();
  });

  it('retains status and unrelated URL parameters when paginating', async () => {
    const { user, fetchMock } = setup('/?status=open&view=compact');
    await screen.findByText('18 tickets');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('Request on page 2');
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('?status=open&view=compact&page=2');
    expect(fetchMock).toHaveBeenLastCalledWith('/api/tickets?page=2&page_size=10&status=open', expect.anything());
  });

  it('uses safe defaults for invalid URL values', async () => {
    const { fetchMock } = setup('/?status=bogus&page=-3');
    await screen.findByText('54 tickets');
    expect(fetchMock).toHaveBeenCalledWith('/api/tickets?page=1&page_size=10', expect.anything());
  });

  it('shows a request error and allows retrying', async () => {
    const { user, fetchMock } = setup();
    await screen.findByText('54 tickets');
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'resolved');
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load tickets');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('18 tickets')).toBeInTheDocument();
  });
});
