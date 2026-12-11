import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import type { EventSearchParams } from '../types';

interface SearchFilterBarProps {
  filters: EventSearchParams;
  onChange: (next: EventSearchParams) => void;
  onSearch: () => void;
  onReset: () => void;
}

export function SearchFilterBar({
  filters,
  onChange,
  onSearch,
  onReset
}: SearchFilterBarProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  const inputClass =
    'w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-md"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="mb-1 block text-xs font-medium text-slate-400">
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            placeholder="Search by name..."
            value={filters.name ?? ''}
            onChange={(e) => onChange({ ...filters, name: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="mb-1 block text-xs font-medium text-slate-400">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="Search by venue..."
            value={filters.venue ?? ''}
            onChange={(e) => onChange({ ...filters, venue: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1 block text-xs font-medium text-slate-400"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category ?? ''}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            className={inputClass}
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="mb-1 block text-xs font-medium text-slate-400"
            >
              Min ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={filters.minPrice ?? ''}
              onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="mb-1 block text-xs font-medium text-slate-400"
            >
              Max ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="1"
              placeholder="500"
              value={filters.maxPrice ?? ''}
              onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="filter-start-date"
              className="mb-1 block text-xs font-medium text-slate-400"
            >
              From Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate ?? ''}
              onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="filter-end-date"
              className="mb-1 block text-xs font-medium text-slate-400"
            >
              To Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate ?? ''}
              onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-500"
          >
            <Search className="h-4 w-4" />
            Search & Filter
          </button>
        </div>
      </div>
    </form>
  );
}
