import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { StageMic3D } from './StageMic3D';

/** Spotlight accent per event category. */
const ACCENTS = [
  { label: 'Concerts', color: '#f97316' },
  { label: 'Conferences', color: '#eab308' },
  { label: 'Sports', color: '#10b981' },
  { label: 'Theatre', color: '#6366f1' }
] as const;

interface StageHeroProps {
  eventCount: number;
  openSeats: number;
  onExplore: () => void;
  onViewPasses?: () => void;
}

export function StageHero({ eventCount, openSeats, onExplore, onViewPasses }: StageHeroProps) {
  const [accent, setAccent] = useState<(typeof ACCENTS)[number]>(ACCENTS[0]);

  return (
    <section className="glass relative grid animate-fade-up gap-6 overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full opacity-25 blur-3xl transition-colors duration-700"
        style={{ background: accent.color }}
      />

      <div className="relative flex flex-col justify-center">
        <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
          Tickets built with{' '}
          <span
            className="bg-clip-text text-transparent transition-all duration-700"
            style={{ backgroundImage: `linear-gradient(90deg, #fde68a, ${accent.color})` }}
          >
            atomic precision
          </span>{' '}
          for every live stage.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Grab front-row seats for concerts, tech conferences, sports finals, and theatre. Drag or
          click the interactive 3D stage microphone to test live acoustic lighting.
        </p>

        <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-white/50">
          Stage spotlight accent
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACCENTS.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => setAccent(a)}
              aria-pressed={accent.label === a.label}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                accent.label === a.label
                  ? 'border-white/40 bg-white/10 text-white'
                  : 'border-transparent text-slate-300 hover:bg-white/5'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: a.color }} />
              {a.label}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-black shadow-lg transition hover:-translate-y-0.5"
            style={{ background: `linear-gradient(90deg, ${accent.color}, #fbbf24)`, boxShadow: `0 10px 30px -8px ${accent.color}` }}
          >
            Explore Upcoming Events <ArrowRight className="h-4 w-4" />
          </button>
          {onViewPasses && (
            <button type="button" onClick={onViewPasses} className="text-sm font-semibold text-white hover:underline">
              View My Passes
            </button>
          )}
        </div>

        <div className="mt-6 flex gap-6 text-sm text-white/60">
          <span><strong className="font-display text-xl text-white">{eventCount}</strong> Upcoming Events</span>
          <span><strong className="font-display text-xl text-white">{openSeats}</strong> Open Seats</span>
        </div>
      </div>

      <div className="relative min-h-[22rem]">
        <StageMic3D accent={accent.color} />
      </div>
    </section>
  );
}
