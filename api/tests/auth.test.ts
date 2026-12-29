import request from 'supertest';
import { beforeAll, expect, it, vi } from 'vitest';

const rows: any[] = [];
vi.mock('../src/modules/users/users.repository', () => ({
  findByEmail: async (email: string) => rows.find((u) => u.Email === email),
  findById: async (id: number) => rows.find((u) => u.UserId === id),
  createUser: async (Email: string, DisplayName: string, PasswordHash: string) => {
    const user = { UserId: rows.length + 1, Email, DisplayName, PasswordHash, Role: 'Requester', IsActive: true };
    rows.push(user);
    return user;
  },
}));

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

it('registers, logs in and returns the current user', async () => {
  const body = { email: 'Test@Example.com', displayName: 'Test', password: 'Passw0rd!', role: 'Admin' };
  const created = await request(app).post('/api/auth/register').send(body);
  expect(created.status).toBe(201);
  expect(created.body.role).toBe('Requester');
  expect(created.body).not.toHaveProperty('PasswordHash');

  const login = await request(app).post('/api/auth/login').send(body);
  expect(login.status).toBe(200);

  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
  expect(me.body.email).toBe('test@example.com');
});

it('rejects a wrong password and bad input', async () => {
  const wrong = await request(app).post('/api/auth/login').send({ email: 'test@example.com', password: 'nope' });
  expect(wrong.status).toBe(401);
  const bad = await request(app).post('/api/auth/register').send({ email: 'x' });
  expect(bad.status).toBe(400);
});
