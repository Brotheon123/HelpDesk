import type { Role } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';
import * as users from '../users/users.repository';
import * as tickets from './tickets.repository';
import type { CreateTicketInput, ListQuery, TicketStatus } from './tickets.schema';

export interface CurrentUser {
  userId: number;
  role: Role;
}

export async function create(input: CreateTicketInput, user: CurrentUser) {
  const ticket = await tickets.createTicket(input, user.userId);
  if (!ticket) throw new HttpError(400, 'Unknown category');
  return ticket;
}

export async function list(query: ListQuery, user: CurrentUser) {
  const result = await tickets.listTickets(query, user.role === 'Requester' ? user.userId : undefined);
  return { ...result, page: query.page, pageSize: query.pageSize };
}

export async function getById(ticketId: number, user: CurrentUser) {
  const ticket = await tickets.findTicket(ticketId);
  // Same 404 for missing and not yours, so ticket numbers reveal nothing.
  if (!ticket || (user.role === 'Requester' && ticket.RequesterId !== user.userId)) {
    throw new HttpError(404, 'Ticket not found');
  }
  return ticket;
}

// Allowed moves. A resolved ticket can be reopened; a closed one is final.
const NEXT: Record<string, TicketStatus[]> = {
  Open: ['InProgress'],
  InProgress: ['Resolved'],
  Resolved: ['Closed', 'InProgress'],
  Closed: [],
};

export async function assign(ticketId: number, assigneeId: number, userId: number) {
  const assignee = await users.findById(assigneeId);
  if (!assignee || !assignee.IsActive || assignee.Role === 'Requester') {
    throw new HttpError(400, 'Assignee must be an active agent or admin');
  }
  const ticket = await tickets.setAssignee(ticketId, assigneeId, userId);
  if (!ticket) throw new HttpError(404, 'Ticket not found');
  return ticket;
}

export async function changeStatus(ticketId: number, status: TicketStatus, userId: number) {
  const current = await tickets.findTicket(ticketId);
  if (!current) throw new HttpError(404, 'Ticket not found');
  if (!NEXT[current.Status]?.includes(status)) {
    throw new HttpError(409, `Cannot move a ticket from ${current.Status} to ${status}`);
  }
  const ticket = await tickets.setStatus(ticketId, current.Status, status, userId);
  if (!ticket) throw new HttpError(409, 'Ticket was changed by someone else. Reload and try again.');
  return ticket;
}

// Requesters see status changes, but not who the ticket was assigned to.
export async function history(ticketId: number, user: CurrentUser) {
  await getById(ticketId, user);
  return tickets.listHistory(ticketId, user.role !== 'Requester');
}
