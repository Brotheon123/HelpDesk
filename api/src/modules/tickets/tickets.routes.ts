import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { validateBody } from '../../middleware/validate';
import * as controller from './tickets.controller';
import { assignSchema, createTicketSchema, statusSchema } from './tickets.schema';

export const ticketsRouter = Router();
ticketsRouter.use(requireAuth);
ticketsRouter.get('/', controller.list);
ticketsRouter.post('/', validateBody(createTicketSchema), controller.create);
ticketsRouter.get('/:id', controller.getById);

const staff = requireRole('Agent', 'Admin');
ticketsRouter.patch('/:id/assignee', staff, validateBody(assignSchema), controller.assign);
ticketsRouter.patch('/:id/status', staff, validateBody(statusSchema), controller.changeStatus);
