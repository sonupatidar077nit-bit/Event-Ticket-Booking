interface StatusBadgeProps {
  label: string;
  tone: 'emerald' | 'rose' | 'amber' | 'indigo' | 'slate';
}

const TONE_CLASSES: Record<StatusBadgeProps['tone'], string> = {
  emerald: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30 shadow-[0_0_18px_-4px_rgba(52,211,153,0.5)]',
  rose: 'bg-rose-400/10 text-rose-300 border-rose-400/30 shadow-[0_0_18px_-4px_rgba(251,113,133,0.5)]',
  amber: 'bg-amber-400/10 text-amber-300 border-amber-400/30 shadow-[0_0_18px_-4px_rgba(251,191,36,0.5)]',
  indigo: 'bg-violet-400/10 text-violet-300 border-violet-400/30 shadow-[0_0_18px_-4px_rgba(167,139,250,0.5)]',
  slate: 'bg-white/5 text-slate-300 border-white/10'
};

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-widest backdrop-blur ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
