'use client';

import { useState } from 'react';

const INITIAL_COUNT = 3;

/**
 * ReviewList — renders scraped audience reviews with expand/collapse.
 * Shows a "no reviews" state gracefully — the AI still runs without them.
 */
export default function ReviewList({ reviews }) {
  const [showAll, setShowAll] = useState(false);

  if (!reviews || reviews.length === 0) {
    return (
      <section className="glass-card p-5 animate-fade-in opacity-0-init delay-400">
        <h2 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
          <span aria-hidden="true">💬</span>
          Audience Reviews
        </h2>
        <p className="text-sm text-gray-500">
          No reviews could be retrieved from IMDB for this title. AI insights above are based on
          the movie's metadata and IMDb rating.
        </p>
      </section>
    );
  }

  const visible = showAll ? reviews : reviews.slice(0, INITIAL_COUNT);

  return (
    <section
      className="glass-card p-5 animate-fade-in opacity-0-init delay-400"
      aria-label={`${reviews.length} audience reviews`}
    >
      <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
        <span aria-hidden="true">💬</span>
        Audience Reviews
        <span className="text-xs text-gray-600 font-normal ml-1">({reviews.length})</span>
      </h2>

      <ul className="space-y-4">
        {visible.map((review, i) => (
          <li
            key={i}
            className="border-b border-white/5 last:border-0 pb-4 last:pb-0"
            aria-label={`Review by ${review.author}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-400">{review.author}</span>
              {review.rating && (
                <span className="text-xs text-gold flex items-center gap-1">
                  <span aria-hidden="true">★</span>
                  {review.rating}/10
                </span>
              )}
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{review.text}</p>
          </li>
        ))}
      </ul>

      {reviews.length > INITIAL_COUNT && (
        <button
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-4 w-full text-xs text-gray-500 hover:text-gray-300 transition-colors py-2 border border-white/5 rounded-lg hover:border-white/10"
          aria-expanded={showAll}
        >
          {showAll ? 'Show less ↑' : `Show all ${reviews.length} reviews ↓`}
        </button>
      )}
    </section>
  );
}
