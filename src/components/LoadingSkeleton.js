'use client';

/**
 * LoadingSkeleton — full page placeholder shown while movie data is fetching.
 * Uses CSS shimmer animation to signal activity without a spinner.
 */
export default function LoadingSkeleton() {
  return (
    <div className="min-h-screen" aria-label="Loading movie data…" aria-busy="true">
      {/* Fake header */}
      <header className="border-b border-white/5 bg-[#080810]/70 h-14 flex items-center px-4">
        <div className="skeleton h-5 w-32" />
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Hero */}
        <div className="glass-card p-6 flex gap-6">
          <div className="skeleton w-36 h-52 sm:w-44 sm:h-64 rounded-xl shrink-0" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="skeleton h-7 w-3/4 rounded" />
            <div className="skeleton h-4 w-1/2 rounded" />
            <div className="skeleton h-10 w-32 rounded" />
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-2/3 rounded" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 space-y-3">
              <div className="skeleton h-5 w-48 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-4/5 rounded" />
              <div className="skeleton h-3 w-full rounded-full mt-4" />
            </div>
            <div className="glass-card p-6 space-y-3">
              <div className="skeleton h-5 w-40 rounded" />
              {[1, 2, 3].map((n) => (
                <div key={n} className="space-y-1.5">
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-3 w-3/4 rounded" />
                </div>
              ))}
            </div>
          </div>

          {/* Cast */}
          <div className="glass-card p-5 space-y-3">
            <div className="skeleton h-5 w-32 rounded" />
            <div className="grid grid-cols-2 gap-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton h-20 rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
