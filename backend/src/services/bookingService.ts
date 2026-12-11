import { AppDatabase } from '../db/database';
import { ForbiddenError, NotFoundError, ValidationError } from '../errors/AppError';
import { IBookingRepository, IEventRepository } from '../repositories/interfaces';
import { BookingRecord, BookingWithEvent, EventRecord } from '../types/models';

function parsePositiveInteger(value: unknown, fieldName: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new ValidationError(`${fieldName} must be a whole number of at least 1`);
  }
  return value;
}

/**
 * Handles atomic ticket booking, seat additions, and booking cancellations.
 */
export class BookingService {
  constructor(
    private readonly db: AppDatabase,
    private readonly eventRepo: IEventRepository,
    private readonly bookingRepo: IBookingRepository
  ) {}

  public bookTickets(userId: number, eventId: number, rawTickets: unknown): BookingRecord {
    const tickets = parsePositiveInteger(rawTickets, 'tickets');

    return this.db.runInTransaction(() => {
      const event = this.eventRepo.findById(eventId);
      if (!event) {
        throw new NotFoundError(`Event with id ${eventId} not found`);
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new ValidationError('Cannot book tickets for an event that has already started or passed');
      }

      if (tickets > event.seatsAvailable) {
        throw new ValidationError(
          `Requested ${tickets} ticket(s), but only ${event.seatsAvailable} seat(s) remain`
        );
      }

      this.eventRepo.adjustSeats(eventId, -tickets);

      const totalPrice = Math.round(event.ticketPrice * tickets * 100) / 100;
      const bookedAt = new Date().toISOString();

      return this.bookingRepo.create({
        userId,
        eventId,
        tickets,
        totalPrice,
        bookedAt
      });
    });
  }

  public addSeats(eventId: number, rawSeats: unknown): EventRecord {
    const seats = parsePositiveInteger(rawSeats, 'seats');

    return this.db.runInTransaction(() => {
      const event = this.eventRepo.findById(eventId);
      if (!event) {
        throw new NotFoundError(`Event with id ${eventId} not found`);
      }

      return this.eventRepo.adjustSeats(eventId, seats)!;
    });
  }

  public getUserBookings(userId: number): BookingWithEvent[] {
    return this.bookingRepo.findByUserIdWithEvent(userId);
  }

  public cancelBooking(userId: number, bookingId: number): BookingRecord {
    return this.db.runInTransaction(() => {
      const booking = this.bookingRepo.findById(bookingId);
      if (!booking) {
        throw new NotFoundError(`Booking with id ${bookingId} not found`);
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('Only the user who made this booking can cancel it');
      }

      if (booking.status === 'cancelled') {
        throw new ValidationError('Booking is already cancelled');
      }

      const event = this.eventRepo.findById(booking.eventId);
      if (!event) {
        throw new NotFoundError('Associated event no longer exists');
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new ValidationError('Cannot cancel a booking after the event has already started');
      }

      this.eventRepo.adjustSeats(event.id, booking.tickets);
      return this.bookingRepo.markCancelled(bookingId)!;
    });
  }
}
