'use client';

import { useEffect, useRef } from 'react';
import { SENTIMENT_CONFIG } from '../lib/constants';
import SentimentBadge from './SentimentBadge';

export default function AISummaryCard({ insights }) {
  const gaugeRef = useRef(null);

  useEffect(() => {
    if (!gaugeRef.current || !insights) return;

    gaugeRef.current.style.transition = 'none';
    gaugeRef.current.style.width = '0%';

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (gaugeRef.current) {
          gaugeRef.current.style.transition = 'width 1.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
          gaugeRef.current.style.width = `${insights.sentimentScore}%`;
        }
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [insights?.sentimentScore]);

  if (!insights) {
    return (
      <div className="glass-card p-6 animate-pulse">
        <div className="h-5 skeleton w-40 mb-4" />
        <div className="h-3 skeleton w-full mb-2" />
        <div className="h-3 skeleton w-3/4 mb-6" />
        <div className="h-2 skeleton w-full rounded-full" />
      </div>
    );
  }

  const config = SENTIMENT_CONFIG[insights.sentiment] || SENTIMENT_CONFIG.mixed;

  return (
    <section className="glass-card p-6 animate-slide-up opacity-0-init delay-200" aria-label="AI Sentiment Analysis">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">🤖</span>
          <h2 className="text-base font-semibold text-white">AI Audience Insight</h2>
          {insights.fallback && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
              Limited data
            </span>
          )}
        </div>
        <SentimentBadge sentiment={insights.sentiment} />
      </div>

      {/* Summary */}
      <p className="text-gray-300 text-sm leading-relaxed mb-6">{insights.summary}</p>

      {/* Gauge */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-500 uppercase tracking-widest">Audience Score</span>
          <span className="text-sm font-bold" style={{ color: config.barColor }}>
            {insights.sentimentScore}/100
          </span>
        </div>

        {/* Track */}
        <div className="h-2 rounded-full w-full" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}>
          {/* Bar — width animated via JS, color via inline style (safe from Tailwind purge) */}
          <div
            ref={gaugeRef}
            className="h-2 rounded-full"
            style={{
              width: '0%',
              backgroundColor: config.barColor,
            }}
            role="progressbar"
            aria-valuenow={insights.sentimentScore}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>

      {/* Highlights */}
      {insights.highlights?.length > 0 && (
        <div>
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-3">Key Observations</p>
          <ul className="space-y-3">
            {insights.highlights.map((highlight, i) => (
              <li
                key={i}
                className="highlight-chip text-sm text-gray-300 leading-relaxed animate-slide-right opacity-0-init"
                style={{ animationDelay: `${300 + i * 100}ms` }}
              >
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}