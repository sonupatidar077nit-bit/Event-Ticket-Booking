import {
  BookingRecord,
  BookingWithEvent,
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  UpdateEventInput,
  User,
  UserRole
} from '../types/models';

export interface IUserRepository {
  findByEmail(email: string): User | undefined;
  findById(id: number): User | undefined;
  create(input: { name: string; email: string; passwordHash: string; role: UserRole }): User;
}

export interface IEventRepository {
  findById(id: number): EventRecord | undefined;
  findByCode(eventCode: string): EventRecord | undefined;
  findUpcoming(nowIso: string): EventRecord[];
  search(filters: EventSearchFilters, nowIso: string): EventRecord[];
  create(input: CreateEventInput): EventRecord;
  update(id: number, input: UpdateEventInput): EventRecord | undefined;
  delete(id: number): boolean;
  adjustSeats(id: number, delta: number): EventRecord | undefined;
}

export interface IBookingRepository {
  create(input: {
    userId: number;
    eventId: number;
    tickets: number;
    totalPrice: number;
    bookedAt: string;
  }): BookingRecord;
  findById(id: number): BookingRecord | undefined;
  findByUserIdWithEvent(userId: number): BookingWithEvent[];
  markCancelled(id: number): BookingRecord | undefined;
}
