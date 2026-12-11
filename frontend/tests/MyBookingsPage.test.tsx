import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import App from '../src/App';

describe('MyBookingsPage', () => {
  beforeEach(() => {
    localStorage.setItem('eventhub_token', 'fake-jwt');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({
        id: 2,
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
        createdAt: new Date().toISOString()
      })
    );
  });

  it('lists bookings and shows Cancel button only on cancellable confirmed upcoming bookings', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'getUpcomingEvents').mockResolvedValue([]);
    vi.spyOn(api, 'getMyBookings').mockResolvedValue([
      {
        id: 1,
        userId: 2,
        eventId: 5,
        tickets: 2,
        totalPrice: 120,
        bookedAt: new Date().toISOString(),
        status: 'confirmed',
        eventCode: 'UP-1',
        eventName: 'Upcoming Jazz Night',
        venue: 'Blue Note',
        category: 'concert',
        eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 60
      },
      {
        id: 2,
        userId: 2,
        eventId: 6,
        tickets: 1,
        totalPrice: 40,
        bookedAt: new Date().toISOString(),
        status: 'cancelled',
        eventCode: 'CXL-2',
        eventName: 'Cancelled Play',
        venue: 'Old Playhouse',
        category: 'theatre',
        eventDateTime: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
        ticketPrice: 40
      }
    ]);
    const cancelSpy = vi.spyOn(api, 'cancelBooking').mockResolvedValue({
      id: 1,
      userId: 2,
      eventId: 5,
      tickets: 2,
      totalPrice: 120,
      bookedAt: new Date().toISOString(),
      status: 'cancelled',
      eventCode: 'UP-1',
      eventName: 'Upcoming Jazz Night',
      venue: 'Blue Note',
      category: 'concert',
      eventDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      ticketPrice: 60
    });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /my bookings/i }));

    await waitFor(() => {
      expect(screen.getByText('Upcoming Jazz Night')).toBeInTheDocument();
      expect(screen.getByText('Cancelled Play')).toBeInTheDocument();
    });

    const cancelButtons = screen.getAllByRole('button', { name: 'Cancel' });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    await waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledWith('fake-jwt', 1);
    });
  });
});
