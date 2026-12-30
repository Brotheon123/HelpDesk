import type { RequestHandler } from 'express';
import { z } from 'zod';
import { HttpError } from '../../middleware/errorHandler';
import { createCategory, listCategories } from './categories.repository';

const categorySchema = z.object({ name: z.string().trim().min(1).max(50) });

export const getCategories: RequestHandler = async (_req, res) => {
  res.json(await listCategories());
};

export const addCategory: RequestHandler = async (req, res) => {
  const { name } = categorySchema.parse(req.body);
  try {
    res.status(201).json(await createCategory(name));
  } catch (err) {
    const code = (err as { number?: number }).number;
    if (code === 2627 || code === 2601) throw new HttpError(409, 'Category already exists');
    throw err;
  }
};
