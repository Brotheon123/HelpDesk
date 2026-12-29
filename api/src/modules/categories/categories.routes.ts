import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { getCategories } from './categories.controller';

export const categoriesRouter = Router();
categoriesRouter.get('/', requireAuth, getCategories);
