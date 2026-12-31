import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, expect, it, vi } from 'vitest';

vi.mock('../src/modules/dashboard/dashboard.repository', () => ({
  getDashboard: async () => ({ byStatus: [], overdue: 0, avgResolutionHours: null, workload: [] }),
}));

const secret = 'test-secret-that-is-at-least-32-characters';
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

it('is limited to agents and admins', async () => {
  const get = (role: string) =>
    request(app).get('/api/dashboard').set('Authorization', `Bearer ${jwt.sign({ userId: 1, role }, secret)}`);
  expect((await get('Requester')).status).toBe(403);
  expect((await get('Agent')).status).toBe(200);
});
