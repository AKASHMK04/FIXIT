import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, totalReviews, size = 16, interactive = false, onChange }) => {
  const stars = [1, 2, 3, 4, 5];

  if (interactive) {
    return (
      <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {stars.map((value) => {
          const active = value <= rating;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange?.(value)}
              className="p-1 rounded hover:scale-110 transition-transform"
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
              aria-checked={value === rating}
              role="radio"
            >
              <Star
                size={size}
                className={active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <Star size={size} className="fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
      <span className="text-sm font-semibold text-[#0F172A]">
        {Number(rating) > 0 ? Number(rating).toFixed(1) : 'New'}
      </span>
      {totalReviews !== undefined && (
        <span className="text-xs text-[#475569]">({totalReviews})</span>
      )}
    </div>
  );
};

export default StarRating;
