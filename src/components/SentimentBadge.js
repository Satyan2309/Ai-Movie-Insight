'use client';

import { SENTIMENT_CONFIG } from '../lib/constants';

/**
 * SentimentBadge — pill that displays positive / mixed / negative with
 * appropriate color coding. Color is never the only indicator (WCAG AA).
 */
export default function SentimentBadge({ sentiment }) {
  const config = SENTIMENT_CONFIG[sentiment] || SENTIMENT_CONFIG.mixed;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border
        ${config.color} ${config.bg} ${config.border}
        animate-slide-right opacity-0-init`}
      aria-label={`Overall sentiment: ${config.label}`}
    >
      <span aria-hidden="true">{config.emoji}</span>
      {config.label}
    </span>
  );
}
