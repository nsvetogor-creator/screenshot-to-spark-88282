import { Star } from "lucide-react";

/** Star rating in half steps, out of 5. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`Рейтинг: ${value} из 5 звёзд`}
      className={`inline-flex gap-0.5 ${className ?? ""}`}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const share = value >= i + 1 ? 1 : value >= i + 0.5 ? 0.5 : 0;
        return (
          <span key={i} className="relative size-4">
            <Star className="absolute inset-0 size-4 text-muted-foreground/40" />
            {share > 0 ? (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${share * 100}%` }}
              >
                <Star className="size-4 fill-star text-star" />
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
