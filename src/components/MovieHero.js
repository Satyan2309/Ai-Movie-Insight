'use client';

import { useEffect, useRef, useState } from 'react';
import Poster3D from './Poster3D';

/** Animated counter that counts up to a number on mount */
function AnimatedRating({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!value) return;
    const target = parseFloat(value);
    let start = null;
    const duration = 1200;

    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      setDisplay((ease * target).toFixed(1));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [value]);

  return <span>{display}</span>;
}

function getRatingColor(r) {
  if (r >= 7.5) return '#4ade80';
  if (r >= 6.0) return '#fbbf24';
  return '#f87171';
}

/** Reveals children when scrolled into view */
function RevealOnScroll({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function MovieHero({ movie }) {
  const { title, year, rating, votes, poster, plot, genre, runtime, director, rated, metascore, awards } = movie;
  const ratingNum = parseFloat(rating);

  const genres = genre ? genre.split(', ') : [];

  return (
    <RevealOnScroll>
      <div
        className="relative rounded-2xl overflow-hidden p-6 sm:p-8"
        style={{
          background: 'rgba(10,10,20,0.7)',
          border: '1px solid rgba(255,255,255,0.07)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {/* Subtle gold top border accent */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(245,197,24,0.4), transparent)' }}
        />

        <div className="flex flex-col sm:flex-row gap-7">
          {/* 3D Poster */}
          <RevealOnScroll delay={100} className="shrink-0 mx-auto sm:mx-0">
            <Poster3D
              src={poster}
              alt={`${title} poster`}
              width={160}
              height={240}
            />
          </RevealOnScroll>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {/* Rated badge + year */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {rated && rated !== 'N/A' && (
                <span
                  className="text-xs px-2 py-0.5 rounded font-mono"
                  style={{ border: '1px solid rgba(255,255,255,0.15)', color: '#9ca3af' }}
                >
                  {rated}
                </span>
              )}
              {year && <span className="text-gray-500 text-sm">{year}</span>}
              {runtime && <span className="text-gray-600 text-sm">· {runtime}</span>}
            </div>

            {/* Title */}
            <RevealOnScroll delay={120}>
              <h1
                className="text-3xl sm:text-4xl font-black text-white leading-tight mb-3"
                style={{ fontFamily: '"Playfair Display", Georgia, serif', letterSpacing: '-0.02em' }}
              >
                {title}
              </h1>
            </RevealOnScroll>

            {/* Genre chips */}
            {genres.length > 0 && (
              <RevealOnScroll delay={180} className="flex flex-wrap gap-2 mb-4">
                {genres.map((g) => (
                  <span
                    key={g}
                    className="text-xs px-2.5 py-1 rounded-full font-medium"
                    style={{
                      background: 'rgba(245,197,24,0.08)',
                      border: '1px solid rgba(245,197,24,0.2)',
                      color: '#d4a800',
                    }}
                  >
                    {g}
                  </span>
                ))}
              </RevealOnScroll>
            )}

            {/* Ratings row */}
            <RevealOnScroll delay={220} className="flex flex-wrap gap-5 mb-5">
              {rating && (
                <div className="flex items-center gap-2">
                  <span style={{ color: '#f5c518', fontSize: '1.4rem' }}>★</span>
                  <div>
                    <div className="flex items-baseline gap-0.5">
                      <span
                        className="text-3xl font-black tabular-nums"
                        style={{ color: getRatingColor(ratingNum) }}
                      >
                        <AnimatedRating value={rating} />
                      </span>
                      <span className="text-gray-600 text-sm">/10</span>
                    </div>
                    {votes && <p className="text-gray-600 text-xs">{votes} ratings</p>}
                  </div>
                </div>
              )}

              {metascore && metascore !== 'N/A' && (
                <div className="flex items-center gap-2">
                  <div
                    className="w-10 h-10 rounded flex items-center justify-center text-sm font-black text-white"
                    style={{
                      background: parseInt(metascore) >= 61 ? '#54a72a' : parseInt(metascore) >= 40 ? '#ffbd3f' : '#f00',
                    }}
                  >
                    {metascore}
                  </div>
                  <span className="text-gray-600 text-xs">Meta<br/>score</span>
                </div>
              )}
            </RevealOnScroll>

            {/* Director */}
            {director && (
              <RevealOnScroll delay={260} className="mb-3">
                <span className="text-xs text-gray-600 uppercase tracking-widest">Directed by </span>
                <span className="text-sm text-gray-300 font-medium">{director}</span>
              </RevealOnScroll>
            )}

            {/* Plot */}
            {plot && (
              <RevealOnScroll delay={300}>
                <p className="text-gray-400 text-sm leading-relaxed line-clamp-3">{plot}</p>
              </RevealOnScroll>
            )}

            {/* Awards */}
            {awards && awards !== 'N/A' && (
              <RevealOnScroll delay={340} className="mt-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs"
                  style={{
                    background: 'rgba(245,197,24,0.07)',
                    border: '1px solid rgba(245,197,24,0.15)',
                    color: '#b8940a',
                  }}
                >
                  <span>🏆</span>
                  <span className="line-clamp-1">{awards}</span>
                </div>
              </RevealOnScroll>
            )}
          </div>
        </div>
      </div>
    </RevealOnScroll>
  );
}