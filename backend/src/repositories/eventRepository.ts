import { AppDatabase } from '../db/database';
import {
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  UpdateEventInput
} from '../types/models';
import { IEventRepository } from './interfaces';

interface EventRow {
  id: number;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

function mapEventRow(row: EventRow): EventRecord {
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    dateTime: row.date_time,
    ticketPrice: row.ticket_price,
    seatsAvailable: row.seats_available,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

/**
 * SQLite-backed repository for event persistence and querying.
 */
export class EventRepository implements IEventRepository {
  constructor(private readonly db: AppDatabase) {}

  public findById(id: number): EventRecord | undefined {
    const stmt = this.db.raw.prepare('SELECT * FROM events WHERE id = ?');
    const row = stmt.get(id) as EventRow | undefined;
    return row ? mapEventRow(row) : undefined;
  }

  public findByCode(eventCode: string): EventRecord | undefined {
    const stmt = this.db.raw.prepare('SELECT * FROM events WHERE lower(event_code) = lower(?)');
    const row = stmt.get(eventCode.trim()) as EventRow | undefined;
    return row ? mapEventRow(row) : undefined;
  }

  public findUpcoming(nowIso: string): EventRecord[] {
    const stmt = this.db.raw.prepare(
      'SELECT * FROM events WHERE date_time > ? ORDER BY date_time ASC'
    );
    const rows = stmt.all(nowIso) as unknown as EventRow[];
    return rows.map(mapEventRow);
  }

  public search(filters: EventSearchFilters, nowIso: string): EventRecord[] {
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (!filters.includePast) {
      conditions.push('date_time > ?');
      params.push(nowIso);
    }

    if (filters.name) {
      conditions.push('lower(name) LIKE ?');
      params.push(`%${filters.name.trim().toLowerCase()}%`);
    }

    if (filters.venue) {
      conditions.push('lower(venue) LIKE ?');
      params.push(`%${filters.venue.trim().toLowerCase()}%`);
    }

    if (filters.category) {
      conditions.push('lower(category) = lower(?)');
      params.push(filters.category.trim());
    }

    if (filters.startDate) {
      conditions.push('date_time >= ?');
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      conditions.push('date_time <= ?');
      params.push(filters.endDate);
    }

    if (filters.minPrice !== undefined) {
      conditions.push('ticket_price >= ?');
      params.push(filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      conditions.push('ticket_price <= ?');
      params.push(filters.maxPrice);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM events ${whereClause} ORDER BY date_time ASC`;
    const rows = this.db.raw.prepare(sql).all(...params) as unknown as EventRow[];
    return rows.map(mapEventRow);
  }

  public create(input: CreateEventInput): EventRecord {
    const now = new Date().toISOString();
    const stmt = this.db.raw.prepare(`
      INSERT INTO events (
        event_code, name, venue, category, date_time, ticket_price, seats_available, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      input.eventCode.trim(),
      input.name.trim(),
      input.venue.trim(),
      input.category.trim().toLowerCase(),
      input.dateTime,
      input.ticketPrice,
      input.seatsAvailable,
      now,
      now
    );

    return this.findById(Number(result.lastInsertRowid))!;
  }

  public update(id: number, input: UpdateEventInput): EventRecord | undefined {
    const existing = this.findById(id);
    if (!existing) {
      return undefined;
    }

    const updatedAt = new Date().toISOString();
    const stmt = this.db.raw.prepare(`
      UPDATE events
      SET event_code = ?, name = ?, venue = ?, category = ?, date_time = ?,
          ticket_price = ?, seats_available = ?, updated_at = ?
      WHERE id = ?
    `);

    stmt.run(
      input.eventCode !== undefined ? input.eventCode.trim() : existing.eventCode,
      input.name !== undefined ? input.name.trim() : existing.name,
      input.venue !== undefined ? input.venue.trim() : existing.venue,
      input.category !== undefined ? input.category.trim().toLowerCase() : existing.category,
      input.dateTime !== undefined ? input.dateTime : existing.dateTime,
      input.ticketPrice !== undefined ? input.ticketPrice : existing.ticketPrice,
      input.seatsAvailable !== undefined ? input.seatsAvailable : existing.seatsAvailable,
      updatedAt,
      id
    );

    return this.findById(id);
  }

  public delete(id: number): boolean {
    const stmt = this.db.raw.prepare('DELETE FROM events WHERE id = ?');
    const result = stmt.run(id);
    return Number(result.changes) > 0;
  }

  public adjustSeats(id: number, delta: number): EventRecord | undefined {
    const existing = this.findById(id);
    if (!existing) {
      return undefined;
    }

    const nextSeats = existing.seatsAvailable + delta;
    if (nextSeats < 0) {
      throw new Error('Cannot reduce seats below zero');
    }

    const updatedAt = new Date().toISOString();
    this.db.raw
      .prepare('UPDATE events SET seats_available = ?, updated_at = ? WHERE id = ?')
      .run(nextSeats, updatedAt, id);

    return this.findById(id);
  }
}
