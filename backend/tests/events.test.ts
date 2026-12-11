import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';
import { createTestDb, TestDbContext } from './helpers/testDb';

function futureIso(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastIso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Events API (/api/events)', () => {
  let ctx: TestDbContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestDb();
    const app = createApp(ctx.db);

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
      adminCode: env.adminSecret
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'UserPassword123!'
    });
    userToken = userRes.body.token;
  });

  afterEach(() => {
    ctx.cleanup();
  });

  it('allows an admin to create an event and rejects regular users with 403', async () => {
    const app = createApp(ctx.db);

    const payload = {
      eventCode: 'EVT-101',
      name: 'Rock Night Live',
      venue: 'Madison Arena',
      category: 'concert',
      dateTime: futureIso(10),
      ticketPrice: 75.5,
      seatsAvailable: 200
    };

    const userAttempt = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(payload);
    expect(userAttempt.status).toBe(403);

    const adminAttempt = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);

    expect(adminAttempt.status).toBe(201);
    expect(adminAttempt.body).toMatchObject({
      eventCode: 'EVT-101',
      name: 'Rock Night Live',
      venue: 'Madison Arena',
      category: 'concert',
      ticketPrice: 75.5,
      seatsAvailable: 200
    });
    expect(adminAttempt.body.id).toBeTypeOf('number');
  });

  it('rejects duplicate event codes with 409 Conflict', async () => {
    const app = createApp(ctx.db);

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UNIQUE-01',
        name: 'First Event',
        venue: 'Hall A',
        category: 'conference',
        dateTime: futureIso(5),
        ticketPrice: 50,
        seatsAvailable: 100
      });

    const dup = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'unique-01',
        name: 'Second Event',
        venue: 'Hall B',
        category: 'conference',
        dateTime: futureIso(7),
        ticketPrice: 60,
        seatsAvailable: 50
      });

    expect(dup.status).toBe(409);
    expect(dup.body.error).toMatch(/event code/i);
  });

  it('rejects invalid event payload (negative price, non-integer seats, invalid date)', async () => {
    const app = createApp(ctx.db);

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BAD-01',
        name: 'Bad Event',
        venue: 'Nowhere',
        category: 'sports',
        dateTime: 'invalid-date',
        ticketPrice: -10,
        seatsAvailable: 12.5
      });

    expect(res.status).toBe(400);
  });

  it('lists only upcoming events ordered by dateTime ascending', async () => {
    const app = createApp(ctx.db);

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'PAST-01',
        name: 'Past Show',
        venue: 'Old Theatre',
        category: 'theatre',
        dateTime: pastIso(2),
        ticketPrice: 30,
        seatsAvailable: 40
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'FUT-02',
        name: 'Later Show',
        venue: 'City Hall',
        category: 'concert',
        dateTime: futureIso(15),
        ticketPrice: 90,
        seatsAvailable: 100
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'FUT-01',
        name: 'Sooner Show',
        venue: 'City Hall',
        category: 'theatre',
        dateTime: futureIso(3),
        ticketPrice: 45,
        seatsAvailable: 80
      });

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].eventCode).toBe('FUT-01');
    expect(res.body[1].eventCode).toBe('FUT-02');
  });

  it('searches events by name, venue, category, date range, and price range', async () => {
    const app = createApp(ctx.db);

    const events = [
      {
        eventCode: 'SRCH-1',
        name: 'Symphony Gala',
        venue: 'Grand Opera House',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 120,
        seatsAvailable: 100
      },
      {
        eventCode: 'SRCH-2',
        name: 'Tech Summit 2027',
        venue: 'Metro Convention Center',
        category: 'conference',
        dateTime: futureIso(12),
        ticketPrice: 250,
        seatsAvailable: 300
      },
      {
        eventCode: 'SRCH-3',
        name: 'Champions Cup Final',
        venue: 'National Stadium',
        category: 'sports',
        dateTime: futureIso(20),
        ticketPrice: 80,
        seatsAvailable: 500
      }
    ];

    for (const evt of events) {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(evt);
    }

    const byName = await request(app)
      .get('/api/events/search?name=symphony')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byName.status).toBe(200);
    expect(byName.body).toHaveLength(1);
    expect(byName.body[0].eventCode).toBe('SRCH-1');

    const byVenueAndCategory = await request(app)
      .get('/api/events/search?venue=convention&category=conference')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byVenueAndCategory.status).toBe(200);
    expect(byVenueAndCategory.body).toHaveLength(1);
    expect(byVenueAndCategory.body[0].eventCode).toBe('SRCH-2');

    const byPriceRange = await request(app)
      .get('/api/events/search?minPrice=75&maxPrice=130')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byPriceRange.status).toBe(200);
    expect(byPriceRange.body.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'SRCH-1',
      'SRCH-3'
    ]);

    const byDateRange = await request(app)
      .get(`/api/events/search?startDate=${encodeURIComponent(futureIso(10))}&endDate=${encodeURIComponent(futureIso(15))}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(byDateRange.status).toBe(200);
    expect(byDateRange.body).toHaveLength(1);
    expect(byDateRange.body[0].eventCode).toBe('SRCH-2');
  });

  it('allows admin to update an event while enforcing unique eventCode', async () => {
    const app = createApp(ctx.db);

    const e1 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-1',
        name: 'Original Name',
        venue: 'Venue 1',
        category: 'theatre',
        dateTime: futureIso(4),
        ticketPrice: 40,
        seatsAvailable: 60
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-2',
        name: 'Other Event',
        venue: 'Venue 2',
        category: 'theatre',
        dateTime: futureIso(6),
        ticketPrice: 55,
        seatsAvailable: 60
      });

    const userUpdate = await request(app)
      .put(`/api/events/${e1.body.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Hacked Name' });
    expect(userUpdate.status).toBe(403);

    const conflictUpdate = await request(app)
      .put(`/api/events/${e1.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'UPD-2' });
    expect(conflictUpdate.status).toBe(409);

    const validUpdate = await request(app)
      .put(`/api/events/${e1.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'UPD-1', name: 'Updated Show Name', ticketPrice: 45 });
    expect(validUpdate.status).toBe(200);
    expect(validUpdate.body.name).toBe('Updated Show Name');
    expect(validUpdate.body.ticketPrice).toBe(45);
  });

  it('allows admin to delete an event and rejects regular users', async () => {
    const app = createApp(ctx.db);

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'DEL-1',
        name: 'Temporary Event',
        venue: 'Hall Z',
        category: 'concert',
        dateTime: futureIso(8),
        ticketPrice: 20,
        seatsAvailable: 25
      });

    const userDelete = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(userDelete.status).toBe(403);

    const adminDelete = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDelete.status).toBe(200);

    const missingDelete = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(missingDelete.status).toBe(404);
  });
});
