import { CalendarDays, LogOut, ShieldCheck, Ticket, User as UserIcon } from 'lucide-react';
import type { User } from '../../types';

export type AppPage = 'dashboard' | 'bookings' | 'admin';

interface NavbarProps {
  user: User;
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
}

export function Navbar({ user, activePage, onNavigate, onLogout }: NavbarProps) {
  const navBtnClass = (page: AppPage) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
      activePage === page
        ? 'btn-glow'
        : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <header className="glass sticky top-0 z-30 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white shadow-lg shadow-fuchsia-500/40 transition-transform duration-500 hover:rotate-12">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <span className="text-gradient block font-display text-lg font-extrabold tracking-tight">EventHub</span>
            <span className="block text-[11px] font-medium text-white/50">
              Live Ticket Booking
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-2" aria-label="Primary Navigation">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={navBtnClass('dashboard')}
          >
            <CalendarDays className="h-4 w-4" />
            Upcoming Events
          </button>

          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className={navBtnClass('bookings')}
          >
            <Ticket className="h-4 w-4" />
            My Bookings
          </button>

          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={navBtnClass('admin')}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Studio
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 sm:flex">
            <UserIcon className="h-4 w-4 text-fuchsia-400" />
            <span className="text-sm font-medium text-slate-200">{user.name}</span>
            {user.role === 'admin' && (
              <span className="rounded bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fuchsia-300">
                Admin
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
