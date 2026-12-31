import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, expect, it, vi } from 'vitest';

const rows: any[] = [];
vi.mock('../src/modules/tickets/tickets.repository', () => ({
  createTicket: async (input: any, RequesterId: number) => {
    if (input.categoryId !== 1) return undefined;
    const ticket = { TicketId: rows.length + 1, Title: input.title, Priority: input.priority, RequesterId };
    rows.push(ticket);
    return ticket;
  },
  listTickets: async (_query: unknown, id?: number) => {
    const items = rows.filter((t) => id === undefined || t.RequesterId === id);
    return { items, total: items.length };
  },
  findTicket: async (id: number) => rows.find((t) => t.TicketId === id),
}));

const secret = 'test-secret-that-is-at-least-32-characters';
const bearer = (userId: number, role: string) => `Bearer ${jwt.sign({ userId, role }, secret)}`;
let app: import('express').Express;

beforeAll(async () => {
  Object.assign(process.env, {
    DB_SERVER: 'localhost',
    DB_NAME: 'test',
    DB_USER: 'test',
    DB_PASSWORD: 'test',
    JWT_SECRET: secret,
  });
  ({ app } = await import('../src/app'));
});

it('creates tickets and keeps requesters to their own', async () => {
  const body = { title: 'Printer', description: 'It is jammed', categoryId: 1 };
  const created = await request(app).post('/api/tickets').set('Authorization', bearer(1, 'Requester')).send(body);
  expect(created.status).toBe(201);
  expect(created.body.Priority).toBe('Medium');

  const other = bearer(2, 'Requester');
  expect((await request(app).get('/api/tickets').set('Authorization', other)).body.items).toEqual([]);
  expect((await request(app).get('/api/tickets/1').set('Authorization', other)).status).toBe(404);

  const agent = bearer(3, 'Agent');
  expect((await request(app).get('/api/tickets').set('Authorization', agent)).body.items).toHaveLength(1);
  expect((await request(app).get('/api/tickets/1').set('Authorization', agent)).status).toBe(200);
});

it('rejects bad input', async () => {
  const auth = bearer(1, 'Requester');
  for (const query of ['page=0', 'pageSize=500', 'status=Nope', 'sort=drop', 'overdue=maybe']) {
    expect((await request(app).get(`/api/tickets?${query}`).set('Authorization', auth)).status).toBe(400);
  }
  const badCategory = { title: 'a', description: 'b', categoryId: 99 };
  expect((await request(app).post('/api/tickets').set('Authorization', auth).send(badCategory)).status).toBe(400);
  expect((await request(app).get('/api/tickets/abc').set('Authorization', auth)).status).toBe(400);
  expect((await request(app).get('/api/tickets')).status).toBe(401);
});
