import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import * as controller from './users.controller';

export const usersRouter = Router();
usersRouter.use(requireAuth);
usersRouter.get('/', requireRole('Agent', 'Admin'), controller.list);
usersRouter.patch('/:id/role', requireRole('Admin'), controller.changeRole);
