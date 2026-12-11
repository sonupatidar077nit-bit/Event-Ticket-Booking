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

describe('Bookings & Seats API (/api/events/:id/book, /add-seats, /api/bookings)', () => {
  let ctx: TestDbContext;
  let adminToken: string;
  let aliceToken: string;
  let bobToken: string;

  beforeEach(async () => {
    ctx = createTestDb();
    const app = createApp(ctx.db);

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'Password123!',
      adminCode: env.adminSecret
    });
    adminToken = adminRes.body.token;

    const aliceRes = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!'
    });
    aliceToken = aliceRes.body.token;

    const bobRes = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'Password123!'
    });
    bobToken = bobRes.body.token;
  });

  afterEach(() => {
    ctx.cleanup();
  });

  it('books tickets, calculates totalPrice at booking time, and decrements seatsAvailable', async () => {
    const app = createApp(ctx.db);

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-01',
        name: 'Jazz Evening',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 42.5,
        seatsAvailable: 10
      });
    const eventId = eventRes.body.id;

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body).toMatchObject({
      eventId,
      tickets: 3,
      totalPrice: 127.5,
      status: 'confirmed'
    });
    expect(bookRes.body.bookedAt).toBeTypeOf('string');

    // Update event ticket price later — existing booking totalPrice must remain 127.5
    await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 99 });

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(myBookings.status).toBe(200);
    expect(myBookings.body).toHaveLength(1);
    expect(myBookings.body[0].totalPrice).toBe(127.5);

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(eventsRes.body[0].seatsAvailable).toBe(7);
  });

  it('rejects invalid ticket counts (0, negative, decimal, exceeding seats) without changing seatsAvailable', async () => {
    const app = createApp(ctx.db);

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-VAL',
        name: 'Comedy Club',
        venue: 'Laugh Factory',
        category: 'theatre',
        dateTime: futureIso(4),
        ticketPrice: 25,
        seatsAvailable: 5
      });
    const eventId = eventRes.body.id;

    for (const invalidTickets of [0, -2, 1.5, 'abc', 6]) {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ tickets: invalidTickets });
      expect(res.status).toBe(400);
    }

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(eventsRes.body[0].seatsAvailable).toBe(5);
  });

  it('rejects booking for past events with 400 Bad Request', async () => {
    const app = createApp(ctx.db);

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'PAST-BOOK',
        name: 'Yesterday Concert',
        venue: 'Old Hall',
        category: 'concert',
        dateTime: pastIso(1),
        ticketPrice: 50,
        seatsAvailable: 20
      });

    const bookRes = await request(app)
      .post(`/api/events/${eventRes.body.id}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 2 });

    expect(bookRes.status).toBe(400);
    expect(bookRes.body.error).toMatch(/past|started/i);
  });

  it('allows admin to add seats and rejects regular users with 403', async () => {
    const app = createApp(ctx.db);

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEATS-1',
        name: 'Tech Conf',
        venue: 'Expo Center',
        category: 'conference',
        dateTime: futureIso(10),
        ticketPrice: 100,
        seatsAvailable: 10
      });
    const eventId = eventRes.body.id;

    const userAttempt = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ seats: 50 });
    expect(userAttempt.status).toBe(403);

    const invalidSeats = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });
    expect(invalidSeats.status).toBe(400);

    const adminAttempt = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(adminAttempt.status).toBe(200);
    expect(adminAttempt.body.seatsAvailable).toBe(60);
  });

  it('allows only the booking owner to cancel before event starts, restores seats, and blocks double-cancel', async () => {
    const app = createApp(ctx.db);

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'CXL-1',
        name: 'Derby Match',
        venue: 'City Stadium',
        category: 'sports',
        dateTime: futureIso(6),
        ticketPrice: 60,
        seatsAvailable: 20
      });
    const eventId = eventRes.body.id;

    const bookingRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 4 });
    const bookingId = bookingRes.body.id;

    // Another user (and even admin) cannot cancel Alice's booking
    const bobCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${bobToken}`);
    expect(bobCancel.status).toBe(403);

    const adminCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminCancel.status).toBe(403);

    // Owner cancels successfully
    const aliceCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(aliceCancel.status).toBe(200);
    expect(aliceCancel.body.status).toBe('cancelled');

    // Seats are restored to 20
    const eventsAfterCancel = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(eventsAfterCancel.body[0].seatsAvailable).toBe(20);

    // Cannot cancel twice
    const secondCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(secondCancel.status).toBe(400);
    expect(secondCancel.body.error).toMatch(/already cancelled/i);
  });

  it('prevents cancelling a booking once the event has started', async () => {
    const app = createApp(ctx.db);

    const soonRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SOON-1',
        name: 'Imminent Show',
        venue: 'Arena',
        category: 'concert',
        dateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        ticketPrice: 30,
        seatsAvailable: 15
      });
    const eventId = soonRes.body.id;

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ tickets: 2 });

    // Simulate event having started by updating its dateTime to the past
    await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ dateTime: pastIso(1) });

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(cancelRes.status).toBe(400);
    expect(cancelRes.body.error).toMatch(/already started|past/i);
  });
});
