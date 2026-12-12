import React, { useState } from 'react';
import { Sparkles, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail: string, demoPassword: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  const inputClass =
    'field';

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="glass w-full max-w-md animate-pop rounded-[2rem] p-8 sm:p-10">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 text-white shadow-lg shadow-fuchsia-500/40">
            <Ticket className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-gradient text-3xl font-extrabold tracking-tight">EventHub</h1>
            <p className="text-xs text-slate-400">Discover & book unforgettable live events</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-full border border-white/10 bg-black/30 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-full py-2 text-sm font-semibold transition-all ${
              mode === 'login' ? 'btn-glow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-full py-2 text-sm font-semibold transition-all ${
              mode === 'register'
                ? 'btn-glow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium text-slate-300">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-glow w-full rounded-xl py-3 text-sm font-semibold"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In to EventHub'
                : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Quick Demo Accounts</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickFill('user@eventhub.com', 'User123!')}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:-translate-y-0.5 hover:border-fuchsia-400/50 hover:text-white"
            >
              Demo User
            </button>
            <button
              type="button"
              onClick={() => quickFill('admin@eventhub.com', 'Admin123!')}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:-translate-y-0.5 hover:border-fuchsia-400/50 hover:text-white"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
