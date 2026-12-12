import { Calendar, MapPin, Ticket, Users, Flame } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { EventItem } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';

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

const CATEGORY_COLORS: Record<string, [string, string]> = {
  concert: ['#8b5cf6', '#ec4899'],
  conference: ['#10b981', '#06b6d4'],
  sports: ['#f59e0b', '#ef4444'],
  theatre: ['#f43f5e', '#a855f7']
};

export function EventCard({ event, onBook }: EventCardProps) {
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;
  const almostGone = !isSoldOut && event.seatsAvailable <= 10;

  const date = new Date(event.dateTime);
  const month = date.toLocaleString(undefined, { month: 'short' });
  const day = date.getDate();
  const formattedDate = date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const key = event.category.toLowerCase();
  const tone = CATEGORY_TONES[key] ?? 'slate';
  const [c1, c2] = CATEGORY_COLORS[key] ?? ['#64748b', '#a78bfa'];
  const fill = Math.max(4, Math.min(100, (event.seatsAvailable / 200) * 100));

  return (
    <article
      className="ticket group flex animate-fade-up flex-col justify-between"
      style={{ '--c1': c1, '--c2': c2 } as CSSProperties}
    >
      {/* Poster header */}
      <div
        className="relative overflow-hidden rounded-t-[1.5rem] px-5 pb-6 pt-5"
        style={{ background: `linear-gradient(135deg, ${c1}55, ${c2}22 60%, transparent)` }}
      >
        <div
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-40 blur-2xl transition-transform duration-700 group-hover:scale-150"
          style={{ background: c2 }}
        />
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-black/30 px-3.5 py-2 backdrop-blur">
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: c2 }}>
              {month}
            </span>
            <span className="font-display text-2xl font-extrabold leading-none text-white">{day}</span>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusBadge label={event.category} tone={tone} />
            <span className="font-mono text-[11px] font-medium tracking-wider text-white/50">
              {event.eventCode}
            </span>
          </div>
        </div>

        <h3 className="relative mt-5 text-xl font-bold leading-snug tracking-tight text-white">
          {event.name}
        </h3>
      </div>

      {/* Perforation */}
      <div className="relative">
        <span className="notch -left-[11px]" />
        <span className="notch -right-[11px]" />
        <div className="mx-6 border-t-2 border-dashed border-white/10" />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-5 pt-4">
        <div className="space-y-2.5 text-sm text-slate-300">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0" style={{ color: c1 }} />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 shrink-0" style={{ color: c1 }} />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 shrink-0" style={{ color: c1 }} />
            {isSoldOut ? (
              <span className="font-semibold text-rose-400">Sold Out</span>
            ) : (
              <span>
                <strong className="text-white">{event.seatsAvailable}</strong> seats available
              </span>
            )}
            {almostGone && (
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-orange-300">
                <Flame className="h-3.5 w-3.5" /> Selling fast
              </span>
            )}
          </div>
          <div className="seat-bar" aria-hidden="true">
            <span style={{ width: `${isSoldOut ? 100 : fill}%`, opacity: isSoldOut ? 0.25 : 1 }} />
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-white/40">
              Price
            </span>
            <span className="font-display text-2xl font-extrabold text-white">
              ${event.ticketPrice.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onBook(event)}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold ${
              isDisabled
                ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                : 'btn-glow'
            }`}
          >
            <Ticket className="h-4 w-4" />
            {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
          </button>
        </div>
      </div>
    </article>
  );
}
