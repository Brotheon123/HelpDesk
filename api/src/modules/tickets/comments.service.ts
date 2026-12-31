import { HttpError } from '../../middleware/errorHandler';
import * as comments from './comments.repository';
import type { CommentInput } from './comments.schema';
import { CurrentUser, getById } from './tickets.service';

// getById returns 404 if the user may not see the ticket.
export async function list(ticketId: number, user: CurrentUser) {
  await getById(ticketId, user);
  return comments.listComments(ticketId, user.role !== 'Requester');
}

export async function add(ticketId: number, input: CommentInput, user: CurrentUser) {
  const ticket = await getById(ticketId, user);
  if (input.isInternal && user.role === 'Requester') {
    throw new HttpError(403, 'Only agents and admins can add internal notes');
  }
  if (ticket.Status === 'Closed') throw new HttpError(409, 'This ticket is closed');
  return comments.addComment(ticketId, user.userId, input);
}
