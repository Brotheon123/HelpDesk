import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { getDashboard } from './dashboard.repository';

export const dashboardRouter = Router();
dashboardRouter.get('/', requireAuth, requireRole('Agent', 'Admin'), async (_req, res) => {
  res.json(await getDashboard());
});
