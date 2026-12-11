import { ConflictError, NotFoundError, ValidationError } from '../errors/AppError';
import { IEventRepository } from '../repositories/interfaces';
import {
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  UpdateEventInput
} from '../types/models';

function parseRequiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  return value.trim();
}

function parseIsoDateTime(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`${field} must be a valid ISO date-time string`);
  }
  return parsed.toISOString();
}

function parseNonNegativeNumber(value: unknown, field: string): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (typeof value === 'boolean' || Number.isNaN(num) || !Number.isFinite(num) || num < 0) {
    throw new ValidationError(`${field} must be a non-negative number`);
  }
  return Math.round(num * 100) / 100;
}

function parseNonNegativeInteger(value: unknown, field: string): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (typeof value === 'boolean' || !Number.isInteger(num) || num < 0) {
    throw new ValidationError(`${field} must be a whole number of at least 0`);
  }
  return num;
}

/**
 * Encapsulates business validation and operations for events.
 */
export class EventService {
  constructor(private readonly eventRepo: IEventRepository) {}

  public createEvent(raw: Record<string, unknown>): EventRecord {
    const input: CreateEventInput = {
      eventCode: parseRequiredString(raw.eventCode, 'eventCode'),
      name: parseRequiredString(raw.name, 'name'),
      venue: parseRequiredString(raw.venue, 'venue'),
      category: parseRequiredString(raw.category, 'category').toLowerCase(),
      dateTime: parseIsoDateTime(raw.dateTime, 'dateTime'),
      ticketPrice: parseNonNegativeNumber(raw.ticketPrice, 'ticketPrice'),
      seatsAvailable: parseNonNegativeInteger(raw.seatsAvailable, 'seatsAvailable')
    };

    const existing = this.eventRepo.findByCode(input.eventCode);
    if (existing) {
      throw new ConflictError(`An event with event code "${input.eventCode}" already exists`);
    }

    return this.eventRepo.create(input);
  }

  public listUpcomingEvents(includePast = false): EventRecord[] {
    const nowIso = new Date().toISOString();
    if (includePast) {
      return this.eventRepo.search({ includePast: true }, nowIso);
    }
    return this.eventRepo.findUpcoming(nowIso);
  }

  public searchEvents(rawQuery: Record<string, unknown>): EventRecord[] {
    const filters: EventSearchFilters = {};

    if (typeof rawQuery.name === 'string' && rawQuery.name.trim()) {
      filters.name = rawQuery.name.trim();
    }
    if (typeof rawQuery.venue === 'string' && rawQuery.venue.trim()) {
      filters.venue = rawQuery.venue.trim();
    }
    if (typeof rawQuery.category === 'string' && rawQuery.category.trim()) {
      filters.category = rawQuery.category.trim();
    }
    if (typeof rawQuery.startDate === 'string' && rawQuery.startDate.trim()) {
      filters.startDate = parseIsoDateTime(rawQuery.startDate, 'startDate');
    }
    if (typeof rawQuery.endDate === 'string' && rawQuery.endDate.trim()) {
      const endRaw = rawQuery.endDate.trim();
      const parsedEnd = parseIsoDateTime(endRaw, 'endDate');
      // If user supplies YYYY-MM-DD without time, include the entire end date
      filters.endDate =
        /^\d{4}-\d{2}-\d{2}$/.test(endRaw)
          ? parsedEnd.replace('T00:00:00.000Z', 'T23:59:59.999Z')
          : parsedEnd;
    }
    if (rawQuery.minPrice !== undefined && rawQuery.minPrice !== '') {
      filters.minPrice = parseNonNegativeNumber(rawQuery.minPrice, 'minPrice');
    }
    if (rawQuery.maxPrice !== undefined && rawQuery.maxPrice !== '') {
      filters.maxPrice = parseNonNegativeNumber(rawQuery.maxPrice, 'maxPrice');
    }
    if (rawQuery.includePast === 'true' || rawQuery.includePast === true) {
      filters.includePast = true;
    }

    return this.eventRepo.search(filters, new Date().toISOString());
  }

  public updateEvent(id: number, raw: Record<string, unknown>): EventRecord {
    const existing = this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError(`Event with id ${id} not found`);
    }

    const updates: UpdateEventInput = {};

    if (raw.eventCode !== undefined) {
      const code = parseRequiredString(raw.eventCode, 'eventCode');
      const duplicate = this.eventRepo.findByCode(code);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictError(`An event with event code "${code}" already exists`);
      }
      updates.eventCode = code;
    }

    if (raw.name !== undefined) {
      updates.name = parseRequiredString(raw.name, 'name');
    }
    if (raw.venue !== undefined) {
      updates.venue = parseRequiredString(raw.venue, 'venue');
    }
    if (raw.category !== undefined) {
      updates.category = parseRequiredString(raw.category, 'category').toLowerCase();
    }
    if (raw.dateTime !== undefined) {
      updates.dateTime = parseIsoDateTime(raw.dateTime, 'dateTime');
    }
    if (raw.ticketPrice !== undefined) {
      updates.ticketPrice = parseNonNegativeNumber(raw.ticketPrice, 'ticketPrice');
    }
    if (raw.seatsAvailable !== undefined) {
      updates.seatsAvailable = parseNonNegativeInteger(raw.seatsAvailable, 'seatsAvailable');
    }

    return this.eventRepo.update(id, updates)!;
  }

  public deleteEvent(id: number): void {
    const deleted = this.eventRepo.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Event with id ${id} not found`);
    }
  }
}
