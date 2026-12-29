import type { RequestHandler } from 'express';
import { listCategories } from './categories.repository';

export const getCategories: RequestHandler = async (_req, res) => {
  res.json(await listCategories());
};
