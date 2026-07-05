import { useState } from "react";

export default function StarRating({
  rating = 0,
  max = 5,
  interactive = false,
  onChange,
  size = "md",
  className = "",
}) {
  const [hover, setHover] = useState(0);

  const sizeClasses = {
    sm: "text-sm",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1;
        const filled = interactive ? starValue <= (hover || rating) : starValue <= rating;
        return (
          <button
            key={starValue}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(starValue)}
            onMouseEnter={() => interactive && setHover(starValue)}
            onMouseLeave={() => interactive && setHover(0)}
            className={
              "leading-none transition-colors " +
              sizeClasses[size] +
              " " +
              (interactive ? "cursor-pointer" : "cursor-default") +
              " " +
              (filled ? "text-yellow-500" : "text-surface-dim")
            }
            aria-label={interactive ? `Rate ${starValue} stars` : `${starValue} stars`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
