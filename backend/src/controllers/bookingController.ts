import { Response } from 'express';
import { ValidationError } from '../errors/AppError';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { BookingService } from '../services/bookingService';

function parseIdParam(rawId: string, label: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError(`Invalid ${label} ID`);
  }
  return id;
}

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  public book = (req: AuthenticatedRequest, res: Response): void => {
    const eventId = parseIdParam(req.params.id, 'event');
    const booking = this.bookingService.bookTickets(
      req.user!.userId,
      eventId,
      req.body?.tickets
    );
    res.status(201).json(booking);
  };

  public addSeats = (req: AuthenticatedRequest, res: Response): void => {
    const eventId = parseIdParam(req.params.id, 'event');
    const updatedEvent = this.bookingService.addSeats(eventId, req.body?.seats);
    res.status(200).json(updatedEvent);
  };

  public getMyBookings = (req: AuthenticatedRequest, res: Response): void => {
    const bookings = this.bookingService.getUserBookings(req.user!.userId);
    res.status(200).json(bookings);
  };

  public cancel = (req: AuthenticatedRequest, res: Response): void => {
    const bookingId = parseIdParam(req.params.id, 'booking');
    const cancelled = this.bookingService.cancelBooking(req.user!.userId, bookingId);
    res.status(200).json(cancelled);
  };
}
