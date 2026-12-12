import { useCallback, useEffect, useState } from 'react';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import type { BookingItem } from '../types';

export function MyBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMyBookings(token);
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: number) => {
    if (!token) return;
    setCancellingId(bookingId);
    setError(null);
    try {
      await api.cancelBooking(token, bookingId);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Review your confirmed and cancelled tickets. You can cancel confirmed bookings before
          the event starts.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-16 text-center">
          <Ticket className="h-10 w-10 text-slate-500" />
          <h2 className="mt-3 text-lg font-semibold text-white">No bookings yet</h2>
          <p className="mt-1 text-sm text-slate-400">
            Explore upcoming events and book your first ticket!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.eventDateTime).getTime() <= Date.now();
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge
                      label={booking.status}
                      tone={booking.status === 'confirmed' ? 'emerald' : 'rose'}
                    />
                    <span className="font-mono text-xs text-slate-400">{booking.eventCode}</span>
                    <span className="text-xs text-slate-500">
                      Booked {new Date(booking.bookedAt).toLocaleString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{booking.eventName}</h3>

                  <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-fuchsia-400" />
                      {booking.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-fuchsia-400" />
                      {new Date(booking.eventDateTime).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 border-t border-slate-800 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">
                      {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                    </span>
                    <span className="text-xl font-bold text-white">
                      ${booking.totalPrice.toFixed(2)}
                    </span>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => void handleCancel(booking.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
