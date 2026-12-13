/**
 * Every point value, cap, level and badge name in one place.
 * Learning points (identifying photos, challenge check-ins) never count as
 * disposals; disposal points are logged separately on the Green Impact page.
 */

/** +10 for viewing disposal advice for a new photo. */
export const IMAGE_POINTS = 10;
/** At most this many photo rewards per local calendar day. */
export const MAX_IMAGE_AWARDS_PER_DAY = 5;
export const CHECKIN_POINTS = 5;
export const COMPLETION_BONUS = 25;

/** +20 when you log that you actually disposed of an identified item. */
export const DISPOSAL_POINTS = 20;
/** A disposal can only be logged once per identified item. */
export const MAX_DISPOSALS_PER_ITEM = 1;
/** At most this many disposal rewards per local calendar day. */
export const MAX_DISPOSALS_PER_DAY = 3;

/** Levels on the Green Impact page, by total points (learning + disposals). */
export const LEVELS = [
  { name: "Seed", minPoints: 0 },
  { name: "Sapling", minPoints: 100 },
  { name: "Tree", minPoints: 300 },
] as const;

export type LevelName = (typeof LEVELS)[number]["name"];

export function levelFor(points: number): LevelName {
  let level: LevelName = LEVELS[0].name;
  for (const entry of LEVELS) {
    if (points >= entry.minPoints) level = entry.name;
  }
  return level;
}

export const DAILY_DISPOSAL_LIMIT_TEXT = `You've reached today's limit of ${MAX_DISPOSALS_PER_DAY} disposal rewards. New disposal rewards resume tomorrow.`;
