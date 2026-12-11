import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { BookTicketsModal } from '../components/BookTicketsModal';
import { EventCard } from '../components/EventCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { useAuth } from '../context/AuthContext';
import type { EventItem, EventSearchParams } from '../types';

export function DashboardPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const loadUpcoming = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getUpcomingEvents(token);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadUpcoming();
  }, [loadUpcoming]);

  const handleSearch = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.searchEvents(token, filters);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters({});
    void loadUpcoming();
  };

  const handleConfirmBooking = async (tickets: number) => {
    if (!token || !selectedEvent) return;
    await api.bookTickets(token, selectedEvent.id, tickets);
    setBannerMessage(
      `Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for "${selectedEvent.name}". View it anytime in My Bookings.`
    );
    await loadUpcoming();
  };

  const availableSeatsTotal = events.reduce((sum, evt) => sum + evt.seatsAvailable, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Upcoming Experiences
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
              Find & Book Your Next Live Event
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Browse concerts, conferences, sports finals, and stage theatre. Filter by venue,
              category, date, or price and lock in your seats instantly.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-5 py-3 text-center">
              <span className="block text-2xl font-bold text-white">{events.length}</span>
              <span className="text-xs text-slate-400">Upcoming Events</span>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-5 py-3 text-center">
              <span className="block text-2xl font-bold text-indigo-400">
                {availableSeatsTotal}
              </span>
              <span className="text-xs text-slate-400">Open Seats</span>
            </div>
          </div>
        </div>
      </section>

      <SearchFilterBar
        filters={filters}
        onChange={setFilters}
        onSearch={() => void handleSearch()}
        onReset={handleReset}
      />

      {bannerMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <span>{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-xs font-semibold text-emerald-300 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-16 text-center">
          <CalendarDays className="h-10 w-10 text-slate-500" />
          <h2 className="mt-3 text-lg font-semibold text-white">No matching upcoming events</h2>
          <p className="mt-1 text-sm text-slate-400">
            Try adjusting or resetting your search filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => (
            <EventCard key={evt.id} event={evt} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookTicketsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}
