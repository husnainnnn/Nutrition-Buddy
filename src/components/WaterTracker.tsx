// Water tracker — tap a droplet for every glass you drink.
// One tap fills the next glass; tapping the last filled glass takes it
// back off, so a slip is one tap to fix. No forms, no typing.

"use client";

import { useData } from "@/lib/store";
import { todayKey } from "@/lib/daily-report";
import { waterForDay, waterStatus } from "@/lib/water";
import { DropletIcon } from "@/components/icons";

export function WaterTracker() {
  const { state, setWater } = useData();
  const day = todayKey();
  const goal = state.profile.waterGlasses || 8;
  const drunk = waterForDay(state.water, day);
  const status = waterStatus(drunk, goal);

  const tapGlass = (index: number) => {
    // Tapping glass N fills up to N — or empties back to N-1 when it is
    // already the last filled one.
    setWater(day, index + 1 === drunk ? index : index + 1);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-medium text-leaf-800">
          <DropletIcon className="h-4 w-4" />
          Water
        </span>
        <span className="text-sm text-stone-500">
          <span className="font-semibold text-stone-800">{drunk}</span> of {status.goal} glasses
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Glasses of water drunk today">
        {Array.from({ length: status.goal }, (_, i) => {
          const filled = i < drunk;
          return (
            <button
              key={i}
              type="button"
              onClick={() => tapGlass(i)}
              aria-label={
                filled
                  ? `Glass ${i + 1} drunk — tap to remove it`
                  : `Log glass ${i + 1}`
              }
              aria-pressed={filled}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-90 ${
                filled
                  ? "border-leaf-600 bg-leaf-600 text-white"
                  : "border-leaf-300 bg-white text-leaf-300 hover:border-leaf-500 hover:text-leaf-500"
              }`}
            >
              <DropletIcon filled={filled} className="h-5 w-5" />
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <p className="text-xs leading-relaxed text-stone-500">{status.message}</p>
        <span className="flex shrink-0 gap-1">
          <button
            type="button"
            aria-label="One less glass of water"
            onClick={() => setWater(day, drunk - 1)}
            disabled={drunk === 0}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-leaf-300 bg-white text-base font-bold text-leaf-700 transition hover:bg-leaf-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            −
          </button>
          <button
            type="button"
            aria-label="One more glass of water"
            onClick={() => setWater(day, drunk + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-leaf-300 bg-white text-base font-bold text-leaf-700 transition hover:bg-leaf-100"
          >
            +
          </button>
        </span>
      </div>

      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-cream-200">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${
            status.done ? "bg-leaf-600" : "bg-leaf-500"
          }`}
          style={{ width: `${Math.min(100, status.pct * 100)}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-stone-400">
        Goal: {status.goal} glasses a day — change it in Settings.
      </p>
    </div>
  );
}
