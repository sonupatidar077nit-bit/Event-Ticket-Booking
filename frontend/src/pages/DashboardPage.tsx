import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { BookTicketsModal } from '../components/events/BookTicketsModal';
import { EventCard } from '../components/events/EventCard';
import { StageHero } from '../components/hero/StageHero';
import { SearchFilterBar } from '../components/events/SearchFilterBar';
import { useAuth } from '../context/AuthContext';
import type { EventItem, EventSearchParams } from '../types';

interface DashboardPageProps {
  onNavigate?: (page: 'bookings') => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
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
      <StageHero
        eventCount={events.length}
        openSeats={availableSeatsTotal}
        onExplore={() => document.getElementById('schedule')?.scrollIntoView?.({ behavior: 'smooth' })}
        onViewPasses={onNavigate ? () => onNavigate('bookings') : undefined}
      />

      <h2 id="schedule" className="scroll-mt-24 pt-4 text-2xl font-bold tracking-tight text-white">
        Next on the Schedule
      </h2>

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
