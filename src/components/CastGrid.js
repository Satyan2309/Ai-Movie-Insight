'use client';

/**
 * CastGrid — displays cast + director cards with a CSS flip animation on hover.
 * The back of the card reveals the person's role.
 */
export default function CastGrid({ cast }) {
  if (!cast?.length) return null;

  return (
    <section className="glass-card p-5 animate-fade-in opacity-0-init delay-300" aria-label="Cast and crew">
      <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
        <span aria-hidden="true">🎭</span>
        Cast &amp; Crew
      </h2>

      <div className="grid grid-cols-2 gap-2">
        {cast.slice(0, 8).map((person, i) => (
          <div
            key={`${person.name}-${i}`}
            className="cast-card h-20"
            title={`${person.name} — ${person.role}`}
          >
            <div className="cast-card-inner relative w-full h-full">
              {/* Front */}
              <div className="cast-front absolute inset-0 rounded-lg bg-white/5 border border-white/8 flex flex-col items-center justify-center p-2 text-center">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-lg mb-1"
                  style={{ background: avatarBg(person.name) }}
                  aria-hidden="true"
                >
                  {initials(person.name)}
                </div>
                <p className="text-xs text-gray-200 font-medium leading-tight line-clamp-2">
                  {person.name}
                </p>
              </div>

              {/* Back */}
              <div className="cast-back absolute inset-0 rounded-lg bg-gold/10 border border-gold/20 flex flex-col items-center justify-center p-2 text-center">
                <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                  {person.role}
                </p>
                <p className="text-xs text-gray-300 leading-tight line-clamp-2">{person.name}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cast.length > 8 && (
        <p className="text-xs text-gray-600 text-center mt-3">
          +{cast.length - 8} more
        </p>
      )}
    </section>
  );
}

/** Returns 1–2 capital initials from a full name */
function initials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

/** Deterministic background color from name string */
function avatarBg(name) {
  const hue = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
  return `hsl(${hue}, 45%, 28%)`;
}
