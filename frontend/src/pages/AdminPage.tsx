import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { AddSeatsModal } from '../components/admin/AddSeatsModal';
import { AdminEventModal } from '../components/admin/AdminEventModal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import type { EventFormPayload, EventItem } from '../types';

export function AdminPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);

  const loadAllEvents = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getUpcomingEvents(token, true);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAllEvents();
  }, [loadAllEvents]);

  const handleSaveEvent = async (payload: EventFormPayload) => {
    if (!token) return;
    if (editingEvent) {
      await api.updateEvent(token, editingEvent.id, payload);
    } else {
      await api.createEvent(token, payload);
    }
    await loadAllEvents();
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    setError(null);
    try {
      await api.deleteEvent(token, id);
      await loadAllEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete event');
    }
  };

  const handleAddSeats = async (seats: number) => {
    if (!token || !seatsEvent) return;
    await api.addSeats(token, seatsEvent.id, seats);
    await loadAllEvents();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Admin Studio</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, update, or remove events and replenish seat inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl btn-glow px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 "
        >
          <Plus className="h-4 w-4" />
          Add New Event
        </button>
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
        <div className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
              <thead className="bg-slate-950/70 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Event</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Date & Time</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Seats</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-800/40">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-fuchsia-300">
                      {evt.eventCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-white">{evt.name}</div>
                      <div className="text-xs text-slate-400">{evt.venue}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge label={evt.category} tone="indigo" />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                      {new Date(evt.dateTime).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-white">
                      ${evt.ticketPrice.toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`font-semibold ${
                          evt.seatsAvailable === 0 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {evt.seatsAvailable}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSeatsEvent(evt)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(evt);
                            setShowCreateModal(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(evt.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCreateModal && (
        <AdminEventModal
          initialEvent={editingEvent}
          onClose={() => {
            setShowCreateModal(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onConfirm={handleAddSeats}
        />
      )}
    </div>
  );
}
