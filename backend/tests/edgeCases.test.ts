import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { seedDatabase } from '../src/db/seed';
import { createTestDb, TestDbContext } from './helpers/testDb';

describe('Health, Seeding, and Edge Cases', () => {
  let ctx: TestDbContext;

  beforeEach(() => {
    ctx = createTestDb();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  it('responds with ok on /api/health', async () => {
    const app = createApp(ctx.db);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('seeds admin, demo user, and sample events idempotently', async () => {
    await seedDatabase(ctx.db);
    await seedDatabase(ctx.db);

    const app = createApp(ctx.db);
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@eventhub.com',
      password: 'Admin123!'
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(eventsRes.status).toBe(200);
    expect(eventsRes.body).toHaveLength(5);
  });

  it('returns 400 on invalid IDs and 404 on missing resources', async () => {
    await seedDatabase(ctx.db);
    const app = createApp(ctx.db);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@eventhub.com',
      password: 'Admin123!'
    });
    const token = adminLogin.body.token;

    const badEventId = await request(app)
      .post('/api/events/not-a-number/book')
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });
    expect(badEventId.status).toBe(400);

    const missingEvent = await request(app)
      .post('/api/events/99999/book')
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });
    expect(missingEvent.status).toBe(404);

    const missingSeatsEvent = await request(app)
      .post('/api/events/99999/add-seats')
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 10 });
    expect(missingSeatsEvent.status).toBe(404);

    const missingCancel = await request(app)
      .post('/api/bookings/99999/cancel')
      .set('Authorization', `Bearer ${token}`);
    expect(missingCancel.status).toBe(404);
  });
});
