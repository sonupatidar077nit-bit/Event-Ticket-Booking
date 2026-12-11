import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createTestDb, TestDbContext } from './helpers/testDb';

describe('Authentication API (/api/auth)', () => {
  let ctx: TestDbContext;

  beforeEach(() => {
    ctx = createTestDb();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  it('registers a new user and returns a JWT token without leaking passwordHash', async () => {
    const app = createApp(ctx.db);

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!'
      });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user).toMatchObject({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'user'
    });
    expect(res.body.user.id).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects duplicate email registration with 409 Conflict', async () => {
    const app = createApp(ctx.db);

    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!'
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Alice Two',
      email: 'ALICE@example.com',
      password: 'Password123!'
    });

    expect(dup.status).toBe(409);
    expect(dup.body.error).toMatch(/already/i);
  });

  it('rejects invalid registration input with 400 Bad Request', async () => {
    const app = createApp(ctx.db);

    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: '123'
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeTypeOf('string');
  });

  it('logs in an existing user with valid credentials and returns JWT', async () => {
    const app = createApp(ctx.db);

    await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'SecretPass99!'
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'SecretPass99!'
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTypeOf('string');
    expect(loginRes.body.user).toMatchObject({
      name: 'Bob Smith',
      email: 'bob@example.com',
      role: 'user'
    });
  });

  it('rejects invalid credentials with 401 Unauthorized', async () => {
    const app = createApp(ctx.db);

    await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'SecretPass99!'
    });

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'WrongPassword'
    });
    expect(wrongPass.status).toBe(401);

    const unknownUser = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'SecretPass99!'
    });
    expect(unknownUser.status).toBe(401);
  });

  it('protects /api/events and /api/bookings/me when JWT is missing or invalid', async () => {
    const app = createApp(ctx.db);

    const noToken = await request(app).get('/api/events');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badToken.status).toBe(401);
  });
});
