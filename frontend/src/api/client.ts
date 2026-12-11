import type {
  AuthResponse,
  BookingItem,
  EventFormPayload,
  EventItem,
  EventSearchParams
} from '../types';

const API_BASE = '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.error ?? 'Request failed', response.status);
  }

  return data as T;
}

export const api = {
  register(payload: { name: string; email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  getUpcomingEvents(token: string, includePast = false): Promise<EventItem[]> {
    const query = includePast ? '?includePast=true' : '';
    return request<EventItem[]>(`/events${query}`, { method: 'GET' }, token);
  },

  searchEvents(token: string, params: EventSearchParams): Promise<EventItem[]> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && String(value).trim() !== '') {
        query.set(key, String(value).trim());
      }
    });
    const qs = query.toString();
    return request<EventItem[]>(`/events/search${qs ? `?${qs}` : ''}`, { method: 'GET' }, token);
  },

  createEvent(token: string, payload: EventFormPayload): Promise<EventItem> {
    return request<EventItem>(
      '/events',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateEvent(
    token: string,
    id: number,
    payload: Partial<EventFormPayload>
  ): Promise<EventItem> {
    return request<EventItem>(
      `/events/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  deleteEvent(token: string, id: number): Promise<{ message: string }> {
    return request<{ message: string }>(`/events/${id}`, { method: 'DELETE' }, token);
  },

  bookTickets(token: string, eventId: number, tickets: number): Promise<BookingItem> {
    return request<BookingItem>(
      `/events/${eventId}/book`,
      { method: 'POST', body: JSON.stringify({ tickets }) },
      token
    );
  },

  addSeats(token: string, eventId: number, seats: number): Promise<EventItem> {
    return request<EventItem>(
      `/events/${eventId}/add-seats`,
      { method: 'POST', body: JSON.stringify({ seats }) },
      token
    );
  },

  getMyBookings(token: string): Promise<BookingItem[]> {
    return request<BookingItem[]>('/bookings/me', { method: 'GET' }, token);
  },

  cancelBooking(token: string, bookingId: number): Promise<BookingItem> {
    return request<BookingItem>(
      `/bookings/${bookingId}/cancel`,
      { method: 'POST' },
      token
    );
  }
};
