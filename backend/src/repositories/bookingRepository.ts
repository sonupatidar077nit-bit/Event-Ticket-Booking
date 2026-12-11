import { AppDatabase } from '../db/database';
import { BookingRecord, BookingStatus, BookingWithEvent } from '../types/models';
import { IBookingRepository } from './interfaces';

interface BookingRow {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
}

interface BookingWithEventRow extends BookingRow {
  event_code: string;
  event_name: string;
  venue: string;
  category: string;
  event_date_time: string;
  ticket_price: number;
}

function mapBookingRow(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    totalPrice: row.total_price,
    bookedAt: row.booked_at,
    status: row.status
  };
}

/**
 * SQLite-backed repository for ticket bookings.
 */
export class BookingRepository implements IBookingRepository {
  constructor(private readonly db: AppDatabase) {}

  public create(input: {
    userId: number;
    eventId: number;
    tickets: number;
    totalPrice: number;
    bookedAt: string;
  }): BookingRecord {
    const stmt = this.db.raw.prepare(`
      INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status)
      VALUES (?, ?, ?, ?, ?, 'confirmed')
    `);

    const result = stmt.run(
      input.userId,
      input.eventId,
      input.tickets,
      input.totalPrice,
      input.bookedAt
    );

    return this.findById(Number(result.lastInsertRowid))!;
  }

  public findById(id: number): BookingRecord | undefined {
    const stmt = this.db.raw.prepare('SELECT * FROM bookings WHERE id = ?');
    const row = stmt.get(id) as BookingRow | undefined;
    return row ? mapBookingRow(row) : undefined;
  }

  public findByUserIdWithEvent(userId: number): BookingWithEvent[] {
    const stmt = this.db.raw.prepare(`
      SELECT
        b.*,
        e.event_code,
        e.name AS event_name,
        e.venue,
        e.category,
        e.date_time AS event_date_time,
        e.ticket_price
      FROM bookings b
      INNER JOIN events e ON e.id = b.event_id
      WHERE b.user_id = ?
      ORDER BY b.booked_at DESC, b.id DESC
    `);

    const rows = stmt.all(userId) as unknown as BookingWithEventRow[];
    return rows.map((row) => ({
      ...mapBookingRow(row),
      eventCode: row.event_code,
      eventName: row.event_name,
      venue: row.venue,
      category: row.category,
      eventDateTime: row.event_date_time,
      ticketPrice: row.ticket_price
    }));
  }

  public markCancelled(id: number): BookingRecord | undefined {
    this.db.raw.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    return this.findById(id);
  }
}
