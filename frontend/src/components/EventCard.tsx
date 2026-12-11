import { Calendar, MapPin, Ticket, Users } from 'lucide-react';
import type { EventItem } from '../types';
import { StatusBadge } from './StatusBadge';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const CATEGORY_TONES: Record<string, 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate'> = {
  concert: 'indigo',
  conference: 'emerald',
  sports: 'amber',
  theatre: 'rose'
};

export function EventCard({ event, onBook }: EventCardProps) {
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;

  const formattedDate = new Date(event.dateTime).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const tone = CATEGORY_TONES[event.category.toLowerCase()] ?? 'slate';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 shadow-lg shadow-black/20 transition hover:border-indigo-500/50 hover:bg-slate-900">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <StatusBadge label={event.category} tone={tone} />
          <span className="font-mono text-xs font-medium text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="text-lg font-bold tracking-tight text-white group-hover:text-indigo-300 transition">
          {event.name}
        </h3>

        <div className="mt-4 space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="truncate">{event.venue}</span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>{formattedDate}</span>
          </div>

          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-indigo-400" />
            {isSoldOut ? (
              <span className="font-semibold text-rose-400">Sold Out</span>
            ) : (
              <span>
                <strong className="text-white">{event.seatsAvailable}</strong> seats available
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <span className="block text-xs uppercase tracking-wider text-slate-400">Price</span>
          <span className="text-xl font-bold text-white">${event.ticketPrice.toFixed(2)}</span>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            isDisabled
              ? 'cursor-not-allowed border border-slate-700 bg-slate-800/80 text-slate-500'
              : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 active:scale-[0.99]'
          }`}
        >
          <Ticket className="h-4 w-4" />
          {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </button>
      </div>
    </article>
  );
}
