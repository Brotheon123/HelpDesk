import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { addCategory, getCategories } from './categories.controller';

export const categoriesRouter = Router();
categoriesRouter.get('/', requireAuth, getCategories);
categoriesRouter.post('/', requireAuth, requireRole('Admin'), addCategory);
