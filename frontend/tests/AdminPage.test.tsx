import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import App from '../src/App';
import type { EventItem } from '../src/types';

describe('AdminPage', () => {
  beforeEach(() => {
    localStorage.setItem('eventhub_token', 'admin-jwt');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({
        id: 1,
        name: 'Admin User',
        email: 'admin@eventhub.com',
        role: 'admin',
        createdAt: new Date().toISOString()
      })
    );
  });

  it('allows admin to navigate to Admin Studio and add seats to an event', async () => {
    const user = userEvent.setup();
    const evt: EventItem = {
      id: 4,
      eventCode: 'ADM-01',
      name: 'Admin Concert',
      venue: 'Main Arena',
      category: 'concert',
      dateTime: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
      ticketPrice: 90,
      seatsAvailable: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    vi.spyOn(api, 'getUpcomingEvents').mockResolvedValue([evt]);
    const addSeatsSpy = vi
      .spyOn(api, 'addSeats')
      .mockResolvedValue({ ...evt, seatsAvailable: 35 });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /admin studio/i }));

    await waitFor(() => {
      expect(screen.getByText('Admin Concert')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Seats' }));
    const seatsInput = screen.getByLabelText(/seats to add/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '25');
    await user.click(screen.getByRole('button', { name: 'Add Seats' }));

    await waitFor(() => {
      expect(addSeatsSpy).toHaveBeenCalledWith('admin-jwt', 4, 25);
    });
  });
});
