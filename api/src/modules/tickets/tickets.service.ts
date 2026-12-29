import type { Role } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';
import * as tickets from './tickets.repository';
import type { CreateTicketInput } from './tickets.schema';

export interface CurrentUser {
  userId: number;
  role: Role;
}

export async function create(input: CreateTicketInput, user: CurrentUser) {
  const ticket = await tickets.createTicket(input, user.userId);
  if (!ticket) throw new HttpError(400, 'Unknown category');
  return ticket;
}

export function list(user: CurrentUser) {
  return tickets.listTickets(user.role === 'Requester' ? user.userId : undefined);
}

export async function getById(ticketId: number, user: CurrentUser) {
  const ticket = await tickets.findTicket(ticketId);
  // Same 404 for missing and not yours, so ticket numbers reveal nothing.
  if (!ticket || (user.role === 'Requester' && ticket.RequesterId !== user.userId)) {
    throw new HttpError(404, 'Ticket not found');
  }
  return ticket;
}
