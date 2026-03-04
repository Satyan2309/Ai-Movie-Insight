'use client';

import { useParams, useRouter } from 'next/navigation';
import useMovieInsight from '../../../hooks/useMovieInsight';
import MovieHero from '../../../components/MovieHero';
import CastGrid from '../../../components/CastGrid';
import AISummaryCard from '../../../components/AISummaryCard';
import ReviewList from '../../../components/ReviewList';
import LoadingSkeleton from '../../../components/LoadingSkeleton';
import ErrorAlert from '../../../components/ErrorAlert';
import SearchBar from '../../../components/SearchBar';

export default function MoviePage() {
  const { id } = useParams();
  const router = useRouter();
  const { movie, reviews, insights, loading, error, refetch } = useMovieInsight(id);

  function handleNewSearch(imdbId) {
    router.push(`/movie/${imdbId}`);
  }

  if (loading) return <LoadingSkeleton />;

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16" style={{ background: '#04040e' }}>
        <div className="w-full max-w-xl">
          <div className="mb-8">
            <SearchBar onSearch={handleNewSearch} />
          </div>
          <ErrorAlert message={error} onRetry={refetch} />
        </div>
      </div>
    );
  }

  if (!movie) return null;

  return (
    <div className="min-h-screen" style={{ background: '#04040e' }}>
      {/* Blurred poster background */}
      {movie.poster && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={movie.poster} alt="" aria-hidden="true" className="w-full h-full object-cover poster-bg" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(4,4,14,0.75) 0%, rgba(4,4,14,0.92) 40%, #04040e 100%)' }} />
        </div>
      )}

      <div className="relative z-10">
        {/* Sticky header */}
        <header
          className="sticky top-0 z-50 border-b"
          style={{
            background: 'rgba(4,4,14,0.75)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="shrink-0 flex items-center gap-2 hover:opacity-70 transition-opacity"
              aria-label="Go to homepage"
            >
              <span className="text-lg">🎬</span>
              <span
                className="text-base font-black hidden sm:block"
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  background: 'linear-gradient(90deg, #f5c518, #ff9d00)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                CineInsight
              </span>
            </button>
            <div className="flex-1 max-w-md">
              <SearchBar onSearch={handleNewSearch} compact />
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <MovieHero movie={movie} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <AISummaryCard insights={insights} />
              <ReviewList reviews={reviews} />
            </div>
            <div>
              <CastGrid cast={movie.cast} />
            </div>
          </div>
        </main>

        <footer className="text-center text-gray-800 text-xs py-8">
          Data from OMDB · Insights by Google Gemini AI · Reviews from IMDB
        </footer>
      </div>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500&display=swap');
      `}</style>
    </div>
  );
}