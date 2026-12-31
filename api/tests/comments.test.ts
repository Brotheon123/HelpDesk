import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, expect, it, vi } from 'vitest';

const rows: { Body: string; IsInternal: boolean }[] = [];
vi.mock('../src/modules/tickets/tickets.repository', () => ({
  findTicket: async () => ({ TicketId: 1, RequesterId: 1, Status: 'Open' }),
}));
vi.mock('../src/modules/tickets/comments.repository', () => ({
  listComments: async (_id: number, internal: boolean) => rows.filter((c) => internal || !c.IsInternal),
  addComment: async (_id: number, _author: number, c: { body: string; isInternal: boolean }) => {
    rows.push({ Body: c.body, IsInternal: c.isInternal });
    return { CommentId: rows.length };
  },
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

const url = '/api/tickets/1/comments';
const post = (auth: string, body: object) => request(app).post(url).set('Authorization', auth).send(body);
const get = (auth: string) => request(app).get(url).set('Authorization', auth);

it('hides internal notes from requesters', async () => {
  const owner = bearer(1, 'Requester');
  const agent = bearer(2, 'Agent');
  expect((await post(agent, { body: 'private', isInternal: true })).status).toBe(201);
  expect((await post(owner, { body: 'hello' })).status).toBe(201);
  expect((await post(owner, { body: 'x', isInternal: true })).status).toBe(403);
  expect((await get(owner)).body).toHaveLength(1);
  expect((await get(agent)).body).toHaveLength(2);
  expect((await get(bearer(3, 'Requester'))).status).toBe(404);
});
