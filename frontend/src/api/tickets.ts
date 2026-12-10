export const statuses = ['open', 'in_progress', 'resolved'] as const;
export type TicketStatus = (typeof statuses)[number];
export type TicketPriority = 'low' | 'medium' | 'high';

export interface Ticket {
  id: number;
  title: string;
  customer: string;
  status: TicketStatus;
  priority: TicketPriority;
}

export interface TicketPage {
  items: Ticket[];
  total: number;
  page: number;
  page_size: number;
}

export interface TicketFilters {
  status: TicketStatus | undefined;
  page: number;
}

export async function fetchTickets(
  filters: TicketFilters,
  signal?: AbortSignal,
): Promise<TicketPage> {
  const params = new URLSearchParams({ page: String(filters.page), page_size: '10' });
  if (filters.status) params.set('status', filters.status);
  const response = await fetch(`/api/tickets?${params}`, { signal });
  if (!response.ok) throw new Error('Could not load tickets. Please try again.');
  return response.json();
}
