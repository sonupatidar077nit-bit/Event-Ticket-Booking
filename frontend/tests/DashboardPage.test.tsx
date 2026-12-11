import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import App from '../src/App';
import type { EventItem } from '../src/types';

function futureIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

describe('DashboardPage', () => {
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

  it('displays upcoming events and disables Book button when sold out', async () => {
    const mockEvents: EventItem[] = [
      {
        id: 1,
        eventCode: 'EVT-1',
        name: 'Available Concert',
        venue: 'Arena A',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 50,
        seatsAvailable: 20,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 2,
        eventCode: 'EVT-2',
        name: 'Full Theatre Show',
        venue: 'Theatre B',
        category: 'theatre',
        dateTime: futureIso(7),
        ticketPrice: 40,
        seatsAvailable: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    vi.spyOn(api, 'getUpcomingEvents').mockResolvedValue(mockEvents);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Available Concert')).toBeInTheDocument();
      expect(screen.getByText('Full Theatre Show')).toBeInTheDocument();
    });

    const bookBtn = screen.getByRole('button', { name: 'Book' });
    expect(bookBtn).toBeEnabled();

    const soldOutBtn = screen.getByRole('button', { name: 'Sold Out' });
    expect(soldOutBtn).toBeDisabled();
  });

  it('opens booking modal, submits tickets, and displays confirmation banner', async () => {
    const user = userEvent.setup();
    const mockEvent: EventItem = {
      id: 10,
      eventCode: 'EVT-10',
      name: 'Tech Summit',
      venue: 'Expo Hall',
      category: 'conference',
      dateTime: futureIso(10),
      ticketPrice: 100,
      seatsAvailable: 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    vi.spyOn(api, 'getUpcomingEvents').mockResolvedValue([mockEvent]);
    const bookSpy = vi.spyOn(api, 'bookTickets').mockResolvedValue({
      id: 99,
      userId: 2,
      eventId: 10,
      tickets: 2,
      totalPrice: 200,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      eventCode: 'EVT-10',
      eventName: 'Tech Summit',
      venue: 'Expo Hall',
      category: 'conference',
      eventDateTime: mockEvent.dateTime,
      ticketPrice: 100
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Tech Summit')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Book' }));
    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookSpy).toHaveBeenCalledWith('fake-jwt', 10, 2);
      expect(screen.getByRole('status')).toHaveTextContent(/booked 2 tickets/i);
    });
  });
});
