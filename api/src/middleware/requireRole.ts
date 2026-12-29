import type { RequestHandler } from 'express';
import type { Role } from './auth';
import { HttpError } from './errorHandler';

export const requireRole = (...roles: Role[]): RequestHandler => (_req, res, next) => {
  if (!roles.includes(res.locals.user?.role)) return next(new HttpError(403, 'Not allowed'));
  next();
};
