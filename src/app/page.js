'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import SearchBar from '../components/SearchBar';
import { EXAMPLE_MOVIE_IDS } from '../lib/constants';

// Load Three.js background only on client — no SSR
const ThreeBackground = dynamic(() => import('../components/ThreeBackground'), { ssr: false });

const RECENT_SEARCHES_KEY = 'cineinsight_recent';
const MAX_RECENT = 5;

// Animated counter for the stats bar
function StatCounter({ target, suffix = '', label }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = 0;
        const duration = 1800;
        const step = (timestamp) => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          const ease = 1 - Math.pow(1 - progress, 3);
          setCount(Math.floor(ease * target));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.5 });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-2xl font-bold text-white tabular-nums">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-xs text-gray-500 mt-1 uppercase tracking-widest">{label}</div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [recentSearches, setRecentSearches] = useState([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = JSON.parse(sessionStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
      setRecentSearches(saved);
    } catch {
      setRecentSearches([]);
    }
  }, []);

  function handleSearch(imdbId) {
    const updated = [imdbId, ...recentSearches.filter((id) => id !== imdbId)].slice(0, MAX_RECENT);
    setRecentSearches(updated);
    sessionStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    router.push(`/movie/${imdbId}`);
  }

  return (
    <main className="relative min-h-screen flex flex-col overflow-hidden" style={{ background: '#04040e' }}>
      {/* Three.js star field */}
      {mounted && <ThreeBackground />}

      {/* Radial vignette overlay */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 50%, transparent 30%, #04040e 100%)',
        }}
      />

      {/* ── Header ── */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎬</span>
          <span
            className="text-xl font-black tracking-tight"
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              background: 'linear-gradient(90deg, #f5c518, #ff9d00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            CineInsight
          </span>
        </div>

      </header>

      {/* ── Hero ── */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        {/* Eyebrow label */}
        <div
          className="mb-6 flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-medium tracking-widest uppercase"
          style={{
            borderColor: 'rgba(245,197,24,0.2)',
            background: 'rgba(245,197,24,0.05)',
            color: '#f5c518',
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.6s ease',
          }}
        >
          <span>✦</span>
          AI-Powered Movie Analysis
          <span>✦</span>
        </div>

        {/* Main headline */}
        <h1
          className="text-center mb-4 leading-none"
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 'clamp(2.8rem, 8vw, 6rem)',
            fontWeight: 900,
            letterSpacing: '-0.02em',
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.7s ease 0.1s',
          }}
        >
          <span className="text-white">Decode the</span>
          <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #f5c518 0%, #ff6b00 50%, #f5c518 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'shimmerText 4s linear infinite',
            }}
          >
            Audience Mind
          </span>
        </h1>

        <p
          className="text-center text-gray-400 mb-10 max-w-md"
          style={{
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '1.05rem',
            lineHeight: 1.7,
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.7s ease 0.2s',
          }}
        >
          Enter any IMDb movie ID and get AI-powered sentiment analysis,
          cast insights, and audience intelligence — in seconds.
        </p>

        {/* Search */}
        <div
          className="w-full max-w-lg"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.97)',
            transition: 'all 0.7s ease 0.3s',
          }}
        >
          <SearchBar onSearch={handleSearch} autoFocus />
        </div>

        {/* Recent searches */}
        {recentSearches.length > 0 && (
          <div
            className="mt-5 flex flex-wrap gap-2 justify-center"
            style={{ opacity: mounted ? 1 : 0, transition: 'opacity 0.6s ease 0.5s' }}
          >
            <span className="text-xs text-gray-700 self-center">Recent:</span>
            {recentSearches.map((id) => (
              <button
                key={id}
                onClick={() => handleSearch(id)}
                className="px-3 py-1 text-xs rounded-full border text-gray-500 hover:text-gold hover:border-gold/40 transition-all duration-200"
                style={{ borderColor: 'rgba(255,255,255,0.1)' }}
              >
                {id}
              </button>
            ))}
          </div>
        )}

        {/* Example movies */}
        <div
          className="mt-14 w-full max-w-3xl"
          style={{
            opacity: mounted ? 1 : 0,
            transition: 'opacity 0.8s ease 0.5s',
          }}
        >
          <p
            className="text-center uppercase mb-7 tracking-[0.3em]"
            style={{ fontSize: '0.7rem', color: '#4b5563', fontFamily: '"DM Sans", sans-serif' }}
          >
            ✦ Popular Titles ✦
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {EXAMPLE_MOVIE_IDS.map(({ id, label }, i) => (
              <button
                key={id}
                onClick={() => handleSearch(id)}
                className="group relative flex flex-col items-center justify-center rounded-2xl border transition-all duration-300 hover:scale-105 hover:-translate-y-2"
                style={{
                  padding: '20px 12px 16px',
                  minHeight: '96px',
                  background: 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))',
                  borderColor: 'rgba(255,255,255,0.18)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  animationDelay: `${i * 80}ms`,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'linear-gradient(145deg, rgba(245,197,24,0.14), rgba(245,197,24,0.06))';
                  e.currentTarget.style.borderColor = 'rgba(245,197,24,0.45)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(245,197,24,0.15), inset 0 1px 0 rgba(245,197,24,0.2)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
                  e.currentTarget.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.08)';
                }}
              >
                {/* Film strip dots */}
                <div className="flex gap-1 mb-3">
                  {[0,1,2].map(d => (
                    <div key={d} style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(245,197,24,0.35)' }} />
                  ))}
                </div>

                <span
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: '#ffffff',
                    textAlign: 'center',
                    lineHeight: 1.25,
                    letterSpacing: '-0.01em',
                    textShadow: '0 1px 8px rgba(0,0,0,0.8)',
                  }}
                >
                  {label}
                </span>

                <span
                  style={{
                    fontFamily: '"DM Mono", "Courier New", monospace',
                    fontSize: '0.65rem',
                    color: '#6b7280',
                    marginTop: '8px',
                    letterSpacing: '0.05em',
                  }}
                >
                  {id}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="relative z-10 w-full border-t py-8" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="max-w-2xl mx-auto px-4 grid grid-cols-3 gap-4">
          <StatCounter target={1000000} suffix="+" label="Movies Covered" />
          <StatCounter target={100} suffix="%" label="AI Accuracy" />
          <StatCounter target={3} suffix="s" label="Avg. Analysis" />
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 text-center text-gray-800 text-xs py-4">
        CineInsight · Powered by OMDB · Google Gemini AI · IMDB
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500&display=swap');

        @keyframes shimmerText {
          0%   { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
    </main>
  );
}