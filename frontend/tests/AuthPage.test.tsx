import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../src/api/client';
import App from '../src/App';

describe('AuthPage', () => {
  it('switches between Sign In and Register forms and signs in a user', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'login').mockResolvedValue({
      token: 'jwt-token',
      user: {
        id: 1,
        name: 'Demo Attendee',
        email: 'user@eventhub.com',
        role: 'user',
        createdAt: new Date().toISOString()
      }
    });
    vi.spyOn(api, 'getUpcomingEvents').mockResolvedValue([]);

    render(<App />);

    expect(screen.getByRole('button', { name: /sign in to eventhub/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Register' }));
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    await user.type(screen.getByLabelText(/email address/i), 'user@eventhub.com');
    await user.type(screen.getByLabelText(/password/i), 'User123!');
    await user.click(screen.getByRole('button', { name: /sign in to eventhub/i }));

    await waitFor(() => {
      expect(screen.getByText(/find & book your next live event/i)).toBeInTheDocument();
    });
  });
});
