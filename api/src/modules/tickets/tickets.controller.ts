import type { RequestHandler } from 'express';
import { ticketIdSchema } from './tickets.schema';
import * as service from './tickets.service';

export const create: RequestHandler = async (req, res) => {
  res.status(201).json(await service.create(req.body, res.locals.user));
};

export const list: RequestHandler = async (_req, res) => {
  res.json(await service.list(res.locals.user));
};

export const getById: RequestHandler = async (req, res) => {
  res.json(await service.getById(ticketIdSchema.parse(req.params.id), res.locals.user));
};

export const assign: RequestHandler = async (req, res) => {
  res.json(await service.assign(ticketIdSchema.parse(req.params.id), req.body.assigneeId, res.locals.user.userId));
};

export const changeStatus: RequestHandler = async (req, res) => {
  res.json(await service.changeStatus(ticketIdSchema.parse(req.params.id), req.body.status, res.locals.user.userId));
};

export const history: RequestHandler = async (req, res) => {
  res.json(await service.history(ticketIdSchema.parse(req.params.id), res.locals.user));
};
