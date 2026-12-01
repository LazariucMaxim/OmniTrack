import { useState } from 'react';
import { Star, X } from 'lucide-react';

const RATING_LABELS = {
  1: 'Appalling',
  2: 'Very Bad',
  3: 'Bad',
  4: 'Below Average',
  5: 'Average',
  6: 'Fine',
  7: 'Good',
  8: 'Very Good',
  9: 'Great',
  10: 'Masterpiece',
};

export default function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const activeRating = hovered || value || 0;

  const handleSelect = (star) => {
    if (value === star) {
      onChange(null);
    } else {
      onChange(star);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        onMouseLeave={() => setHovered(0)}
        className="inline-flex items-center gap-1 flex-wrap"
      >
        {Array.from({ length: 10 }, (_, idx) => {
          const star = idx + 1;
          const filled = star <= activeRating;

          return (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onClick={() => handleSelect(star)}
              title={`${star}/10 — ${RATING_LABELS[star]}`}
              className="p-1 rounded-md hover:bg-slate-800/80 transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                className={`w-5 h-5 transition-colors ${
                  filled
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-600 hover:text-slate-400'
                }`}
              />
            </button>
          );
        })}

        {value !== null && value !== undefined && (
          <button
            type="button"
            onClick={() => onChange(null)}
            title="Clear rating"
            className="ml-1.5 p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="text-xs font-medium h-4">
        {activeRating > 0 ? (
          <span className="text-amber-300">
            {activeRating}/10{' '}
            <span className="text-slate-400">
              • {RATING_LABELS[activeRating]}
            </span>
          </span>
        ) : (
          <span className="text-slate-500">Click a star to rate (1–10)</span>
        )}
      </div>
    </div>
  );
}
