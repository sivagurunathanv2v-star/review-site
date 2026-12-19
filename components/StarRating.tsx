"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function StarRating({
  rating,
  max = 5,
  size = "md",
  interactive = false,
  onChange,
}: StarRatingProps) {
  const sizeClass =
    size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-4 w-4";

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role={interactive ? "radiogroup" : undefined}
      aria-label={interactive ? "Star rating" : `Rated ${rating} out of ${max}`}
    >
      {Array.from({ length: max }, (_, idx) => {
        const value = idx + 1;
        const filled = value <= Math.round(rating);
        if (interactive) {
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange?.(value)}
              aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
              className="p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-royal transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  sizeClass,
                  value <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-300"
                )}
              />
            </button>
          );
        }
        return (
          <Star
            key={value}
            className={cn(
              sizeClass,
              filled
                ? "fill-amber-400 text-amber-400"
                : "fill-slate-200 text-slate-300"
            )}
          />
        );
      })}
    </div>
  );
}
