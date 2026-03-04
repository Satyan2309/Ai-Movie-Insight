'use client';

import { useState } from 'react';
import { validateImdbId, normalizeImdbId } from '../lib/validators';

/**
 * SearchBar — IMDb ID input with inline validation and submit.
 *
 * Props:
 *   onSearch(imdbId: string)  — called with valid, normalized ID
 *   autoFocus?: boolean
 *   compact?: boolean         — smaller variant for the sticky header
 */
export default function SearchBar({ onSearch, autoFocus = false, compact = false }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const id = normalizeImdbId(value);
    const validation = validateImdbId(id);

    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setError('');
    onSearch(id);
  }

  function handleChange(e) {
    setValue(e.target.value);
    if (error) setError(''); // Clear error on new input
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} noValidate>
        <div className={`flex gap-2 ${compact ? '' : 'flex-col sm:flex-row'}`}>
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none select-none">
              🎥
            </span>
            <input
              type="text"
              value={value}
              onChange={handleChange}
              placeholder={compact ? 'Search by IMDb ID…' : 'Enter IMDb ID  (e.g. tt0133093)'}
              autoFocus={autoFocus}
              spellCheck={false}
              aria-label="IMDb movie ID"
              aria-describedby={error ? 'search-error' : undefined}
              className={`search-input w-full bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 transition-all duration-200
                ${compact ? 'pl-9 pr-4 py-2 text-sm' : 'pl-10 pr-4 py-3.5 text-base'}
                ${error ? 'border-red-500/50 bg-red-500/5' : 'hover:border-white/20'}`}
            />
          </div>

          <button
            type="submit"
            className={`shrink-0 font-semibold rounded-xl bg-gold text-black hover:bg-gold-dim active:scale-95 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-gold/50
              ${compact ? 'px-4 py-2 text-sm' : 'px-6 py-3.5 text-base'}`}
            aria-label="Analyze movie"
          >
            {compact ? 'Analyze' : 'Analyze →'}
          </button>
        </div>

        {error && (
          <p id="search-error" role="alert" className="mt-2 text-sm text-red-400 flex items-center gap-1.5">
            <span aria-hidden="true">⚠</span>
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
