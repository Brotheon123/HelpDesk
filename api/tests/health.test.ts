import request from 'supertest';
import { beforeAll, expect, it } from 'vitest';

let app: import('express').Express;

beforeAll(async () => {
  Object.assign(process.env, {
    DB_SERVER: 'localhost',
    DB_NAME: 'test',
    DB_USER: 'test',
    DB_PASSWORD: 'test',
    JWT_SECRET: 'test-secret-that-is-at-least-32-characters',
  });
  ({ app } = await import('../src/app'));
});

it('reports healthy', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
});

it('rejects categories without a token', async () => {
  const res = await request(app).get('/api/categories');
  expect(res.status).toBe(401);
});
