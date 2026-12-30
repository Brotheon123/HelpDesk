import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, expect, it, vi } from 'vitest';

const ticket = { TicketId: 1, Status: 'Open', AssigneeId: null as number | null, RequesterId: 1 };
vi.mock('../src/modules/tickets/tickets.repository', () => ({
  findTicket: async (id: number) => (id === 1 ? { ...ticket } : undefined),
  setStatus: async (_id: number, _from: string, to: string) => ({ ...ticket, Status: (ticket.Status = to) }),
  setAssignee: async (_id: number, AssigneeId: number) => ({ ...ticket, AssigneeId }),
}));
vi.mock('../src/modules/users/users.repository', () => ({
  findById: async (id: number) => ({ UserId: id, IsActive: true, Role: id === 2 ? 'Agent' : 'Requester' }),
  setRole: async (UserId: number, Role: string) => ({ UserId, Role }),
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

const patch = (url: string, role: string, body: object, id = 9) =>
  request(app).patch(url).set('Authorization', bearer(id, role)).send(body);

it('enforces roles, assignees and the status flow', async () => {
  expect((await patch('/api/tickets/1/status', 'Requester', { status: 'InProgress' })).status).toBe(403);
  expect((await patch('/api/tickets/1/status', 'Agent', { status: 'Closed' })).status).toBe(409);
  expect((await patch('/api/tickets/1/status', 'Agent', { status: 'InProgress' })).status).toBe(200);
  expect((await patch('/api/tickets/1/assignee', 'Agent', { assigneeId: 3 })).status).toBe(400);
  expect((await patch('/api/tickets/1/assignee', 'Agent', { assigneeId: 2 })).status).toBe(200);
  expect((await patch('/api/users/2/role', 'Agent', { role: 'Admin' })).status).toBe(403);
  expect((await patch('/api/users/9/role', 'Admin', { role: 'Agent' })).status).toBe(400);
  expect((await patch('/api/users/2/role', 'Admin', { role: 'Agent' })).status).toBe(200);
});
