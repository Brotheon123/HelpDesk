import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from './errorHandler';

export type Role = 'Requester' | 'Agent' | 'Admin';

export const requireAuth: RequestHandler = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new HttpError(401, 'Sign in required'));
  try {
    res.locals.user = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired token'));
  }
};
