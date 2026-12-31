import type { RequestHandler } from 'express';
import * as service from './comments.service';
import { ticketIdSchema } from './tickets.schema';

export const list: RequestHandler = async (req, res) => {
  res.json(await service.list(ticketIdSchema.parse(req.params.id), res.locals.user));
};

export const add: RequestHandler = async (req, res) => {
  res.status(201).json(await service.add(ticketIdSchema.parse(req.params.id), req.body, res.locals.user));
};
