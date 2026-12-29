import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import * as controller from './tickets.controller';
import { createTicketSchema } from './tickets.schema';

export const ticketsRouter = Router();
ticketsRouter.use(requireAuth);
ticketsRouter.get('/', controller.list);
ticketsRouter.post('/', validateBody(createTicketSchema), controller.create);
ticketsRouter.get('/:id', controller.getById);
