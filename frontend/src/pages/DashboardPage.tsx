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
      <section className="glass relative animate-fade-up overflow-hidden rounded-[2rem] p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 animate-spin-slow rounded-full border border-dashed border-fuchsia-400/30" />
        <div className="pointer-events-none absolute -right-4 -top-8 h-44 w-44 animate-spin-slow rounded-full border border-violet-400/20" style={{ animationDirection: 'reverse' }} />
        <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-fuchsia-200">
              <Sparkles className="h-3.5 w-3.5" />
              Upcoming Experiences
            </div>
            <h1 className="text-gradient mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Find & Book Your Next Live Event
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse concerts, conferences, sports finals, and stage theatre. Filter by venue,
              category, date, or price and lock in your seats instantly.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="glass min-w-[7.5rem] rounded-2xl px-6 py-4 text-center">
              <span className="block font-display text-3xl font-extrabold text-white">{events.length}</span>
              <span className="text-xs text-white/50">Upcoming Events</span>
            </div>
            <div className="glass min-w-[7.5rem] rounded-2xl px-6 py-4 text-center">
              <span className="text-gradient block font-display text-3xl font-extrabold">
                {availableSeatsTotal}
              </span>
              <span className="text-xs text-white/50">Open Seats</span>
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
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="shimmer-card h-80 rounded-3xl border border-white/5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center glass rounded-3xl border-dashed py-20 text-center">
          <CalendarDays className="h-10 w-10 text-slate-500" />
          <h2 className="mt-3 text-lg font-semibold text-white">No matching upcoming events</h2>
          <p className="mt-1 text-sm text-slate-400">
            Try adjusting or resetting your search filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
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
