import type { RequestHandler } from 'express';
import { z } from 'zod';
import * as service from './users.service';

const role = z.enum(['Requester', 'Agent', 'Admin']);
const userId = z.coerce.number().int().positive().max(2147483647);

export const list: RequestHandler = async (req, res) => {
  res.json(await service.list(role.parse(req.query.role)));
};

export const changeRole: RequestHandler = async (req, res) => {
  const body = z.object({ role }).parse(req.body);
  res.json(await service.changeRole(userId.parse(req.params.id), body.role, res.locals.user.userId));
};
