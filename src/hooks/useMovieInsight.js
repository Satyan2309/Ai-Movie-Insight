'use client';

import { useState, useEffect, useCallback } from 'react';
import { validateImdbId } from '../lib/validators';
import { API_ROUTES } from '../lib/constants';

/**
 * Orchestrates fetching movie metadata, reviews, and AI insights.
 *
 * Flow:
 *  1. Fetch movie data (fast)
 *  2. In parallel: fetch reviews + pass movie to insights endpoint
 *  3. Update UI progressively as each piece arrives
 */
export default function useMovieInsight(imdbId) {
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!imdbId) return;

    const validation = validateImdbId(imdbId);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    setError(null);
    setMovie(null);
    setReviews([]);
    setInsights(null);

    try {
      // Step 1: Fetch movie metadata (required before insights)
      const movieRes = await fetch(API_ROUTES.MOVIE(imdbId));
      const movieData = await movieRes.json();

      if (!movieRes.ok) {
        throw new Error(movieData.error || 'Failed to fetch movie details.');
      }

      setMovie(movieData);

      // Step 2: Fetch reviews + generate insights in parallel
      const [reviewsRes, insightsRes] = await Promise.allSettled([
        fetch(API_ROUTES.REVIEWS(imdbId)),
        // We need reviews before calling insights, so we chain after reviews fetch
        // Use a small delay to let reviews fetch start, then fire insights with empty reviews
        // for immediate feedback — insights will re-run if reviews arrive later
        fetch(API_ROUTES.INSIGHTS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ movie: movieData, reviews: [] }),
        }),
      ]);

      // Process reviews
      let fetchedReviews = [];
      if (reviewsRes.status === 'fulfilled' && reviewsRes.value.ok) {
        const reviewsData = await reviewsRes.value.json();
        fetchedReviews = reviewsData.reviews || [];
        setReviews(fetchedReviews);
      }

      // Process initial insights
      if (insightsRes.status === 'fulfilled' && insightsRes.value.ok) {
        const initialInsights = await insightsRes.value.json();
        setInsights(initialInsights);
      }

      // Step 3: If we got reviews, regenerate insights with full context
      if (fetchedReviews.length > 0) {
        try {
          const enrichedRes = await fetch(API_ROUTES.INSIGHTS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ movie: movieData, reviews: fetchedReviews }),
          });

          if (enrichedRes.ok) {
            const enrichedInsights = await enrichedRes.json();
            setInsights(enrichedInsights);
          }
        } catch {
          // Keep initial insights if enriched call fails — non-fatal
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [imdbId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { movie, reviews, insights, loading, error, refetch: fetchAll };
}
