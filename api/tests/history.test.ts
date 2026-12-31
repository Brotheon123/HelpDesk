import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, expect, it, vi } from 'vitest';

const setStatus = vi.fn(async () => ({ TicketId: 1, Status: 'InProgress' }));
const listHistory = vi.fn(async () => []);
vi.mock('../src/modules/tickets/tickets.repository', () => ({
  findTicket: async () => ({ TicketId: 1, RequesterId: 1, Status: 'Open' }),
  setStatus,
  listHistory,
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

it('records who made a change and limits what requesters see', async () => {
  await request(app)
    .patch('/api/tickets/1/status')
    .set('Authorization', bearer(5, 'Agent'))
    .send({ status: 'InProgress' });
  expect(setStatus).toHaveBeenCalledWith(1, 'Open', 'InProgress', 5);

  const get = (auth: string) => request(app).get('/api/tickets/1/history').set('Authorization', auth);
  await get(bearer(1, 'Requester'));
  expect(listHistory).toHaveBeenLastCalledWith(1, false);
  await get(bearer(5, 'Agent'));
  expect(listHistory).toHaveBeenLastCalledWith(1, true);
  expect((await get(bearer(2, 'Requester'))).status).toBe(404);
});
