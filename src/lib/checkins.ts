// Hunger & mood check-ins at meals (Sat 5 Dec).
//
// When a plate is saved the user can optionally note how hungry they were
// before the meal (1–5) and how they were feeling. It is a check-in, not a
// judgement: the point is spotting patterns over time — e.g. "stressed"
// evenings that run over target — not scoring feelings. Both fields are
// optional and older plates simply have none.
//
// Everything here is pure and unit-tested: the Log page stores the raw
// values on the plate, this module turns them into labels and summaries.

export type Mood = "happy" | "calm" | "stressed" | "tired" | "bored" | "celebrating";

/** Hunger before the meal, 1 (barely) to 5 (starving). */
export const HUNGER_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "Barely hungry" },
  { value: 2, label: "A little hungry" },
  { value: 3, label: "Hungry" },
  { value: 4, label: "Very hungry" },
  { value: 5, label: "Starving" },
];

export const MOOD_OPTIONS: { value: Mood; label: string }[] = [
  { value: "happy", label: "Happy" },
  { value: "calm", label: "Calm" },
  { value: "stressed", label: "Stressed" },
  { value: "tired", label: "Tired" },
  { value: "bored", label: "Bored" },
  { value: "celebrating", label: "Celebrating" },
];

export function hungerLabel(level: number | null | undefined): string | null {
  if (typeof level !== "number") return null;
  return HUNGER_OPTIONS.find((o) => o.value === level)?.label ?? null;
}

export function moodLabel(mood: string | null | undefined): string | null {
  if (!mood) return null;
  return MOOD_OPTIONS.find((o) => o.value === mood)?.label ?? null;
}

/** One plate's check-in, as stored on the analysis. */
export interface PlateCheckin {
  hunger?: number | null;
  mood?: string | null;
}

export interface CheckinSummary {
  /** Plates that carried at least one check-in answer. */
  count: number;
  /** Mean hunger across those plates, one decimal, or null when none. */
  avgHunger: number | null;
  avgHungerLabel: string | null;
  /** The mood that came up most (first seen wins a tie), or null. */
  topMood: string | null;
}

/** Summarise a set of plates' check-ins — a day's plates, for example.
 *  Plates with no check-in are skipped, never counted as zero. */
export function summariseCheckins(plates: PlateCheckin[]): CheckinSummary {
  const withCheckin = plates.filter(
    (p) => hungerLabel(p.hunger) !== null || moodLabel(p.mood) !== null
  );
  const hungers = withCheckin
    .map((p) => p.hunger)
    .filter((h): h is number => typeof h === "number" && hungerLabel(h) !== null);
  const avgHunger =
    hungers.length > 0
      ? Math.round((hungers.reduce((s, h) => s + h, 0) / hungers.length) * 10) / 10
      : null;

  const moodCounts = new Map<string, number>();
  for (const p of withCheckin) {
    const label = moodLabel(p.mood);
    if (label) moodCounts.set(label, (moodCounts.get(label) ?? 0) + 1);
  }
  let topMood: string | null = null;
  let topCount = 0;
  for (const [label, n] of moodCounts) {
    if (n > topCount) {
      topMood = label;
      topCount = n;
    }
  }

  return {
    count: withCheckin.length,
    avgHunger,
    avgHungerLabel:
      avgHunger === null ? null : hungerLabel(Math.round(avgHunger)),
    topMood,
  };
}
