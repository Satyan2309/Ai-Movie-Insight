'use client';

/**
 * ErrorAlert — displays a user-friendly error with an optional retry action.
 */
export default function ErrorAlert({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="glass-card border border-red-500/20 p-6 text-center animate-fade-in"
    >
      <div className="text-4xl mb-3" aria-hidden="true">😕</div>
      <h2 className="text-white font-semibold mb-2">Something went wrong</h2>
      <p className="text-gray-400 text-sm mb-5 max-w-sm mx-auto leading-relaxed">{message}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200"
          aria-label="Retry the request"
        >
          Try again
        </button>
      )}
    </div>
  );
}
