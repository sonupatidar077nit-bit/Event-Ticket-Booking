import React, { useState } from 'react';
import { Ticket, X } from 'lucide-react';
import type { EventItem } from '../types';

interface BookTicketsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void>;
}

export function BookTicketsModal({ event, onClose, onConfirm }: BookTicketsModalProps) {
  const [ticketsInput, setTicketsInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedTickets = Number(ticketsInput);
  const validTickets = Number.isInteger(parsedTickets) && parsedTickets >= 1 ? parsedTickets : 0;
  const totalPrice = (event.ticketPrice * validTickets).toFixed(2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isInteger(parsedTickets) || parsedTickets < 1) {
      setError('Please enter a whole number of tickets (at least 1)');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(parsedTickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-medium text-indigo-400">
              {event.eventCode}
            </span>
            <h2 id="book-modal-title" className="mt-0.5 text-xl font-bold text-white">
              Book Tickets
            </h2>
            <p className="mt-1 text-sm text-slate-400">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm">
            <div className="flex justify-between text-slate-300">
              <span>Venue</span>
              <span className="font-medium text-white">{event.venue}</span>
            </div>
            <div className="mt-2 flex justify-between text-slate-300">
              <span>Available Seats</span>
              <span className="font-medium text-emerald-400">{event.seatsAvailable}</span>
            </div>
            <div className="mt-2 flex justify-between text-slate-300">
              <span>Price per Ticket</span>
              <span className="font-medium text-white">${event.ticketPrice.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label htmlFor="ticket-quantity" className="mb-1.5 block text-sm font-medium text-slate-200">
              Number of Tickets
            </label>
            <input
              id="ticket-quantity"
              type="number"
              min={1}
              max={event.seatsAvailable}
              step={1}
              value={ticketsInput}
              onChange={(e) => setTicketsInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              required
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-indigo-500/10 px-4 py-3 border border-indigo-500/20">
            <span className="text-sm font-medium text-indigo-200">Total Amount</span>
            <span className="text-xl font-bold text-white">${totalPrice}</span>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 disabled:opacity-50"
            >
              <Ticket className="h-4 w-4" />
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
