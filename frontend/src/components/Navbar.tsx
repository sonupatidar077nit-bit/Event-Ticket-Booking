import { CalendarDays, LogOut, ShieldCheck, Ticket, User as UserIcon } from 'lucide-react';
import type { User } from '../types';

export type AppPage = 'dashboard' | 'bookings' | 'admin';

interface NavbarProps {
  user: User;
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
}

export function Navbar({ user, activePage, onNavigate, onLogout }: NavbarProps) {
  const navBtnClass = (page: AppPage) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
      activePage === page
        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">EventHub</span>
            <span className="block text-[11px] font-medium text-slate-400">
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
          <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 sm:flex">
            <UserIcon className="h-4 w-4 text-indigo-400" />
            <span className="text-sm font-medium text-slate-200">{user.name}</span>
            {user.role === 'admin' && (
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                Admin
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
