// Favourite star — one tap to star a food, one tap to unstar it.
// Starred foods jump to the top of the food picker on the Daily Log page.

"use client";

import { StarIcon } from "@/components/icons";

export function FavouriteButton({
  active,
  onToggle,
  foodName,
}: {
  active: boolean;
  onToggle: () => void;
  foodName: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? `Remove ${foodName} from favourites` : `Save ${foodName} as a favourite`}
      title={active ? "Favourited — tap to remove" : "Tap to favourite"}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition active:scale-90 ${
        active
          ? "text-honey-500 hover:bg-honey-400/10"
          : "text-stone-300 hover:bg-cream-100 hover:text-honey-500"
      }`}
    >
      <StarIcon filled={active} className="h-5 w-5" />
    </button>
  );
}
