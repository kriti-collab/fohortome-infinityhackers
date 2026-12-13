import { z } from "zod";
import {
  CHALLENGES,
  type BadgeName,
  type Challenge,
} from "@/data/challenges";
import {
  CHECKIN_POINTS,
  COMPLETION_BONUS,
  DISPOSAL_POINTS,
  IMAGE_POINTS,
  MAX_DISPOSALS_PER_DAY,
  MAX_DISPOSALS_PER_ITEM,
  MAX_IMAGE_AWARDS_PER_DAY,
} from "./config";

export {
  CHECKIN_POINTS,
  COMPLETION_BONUS,
  IMAGE_POINTS,
  MAX_IMAGE_AWARDS_PER_DAY,
  DISPOSAL_POINTS,
};
const MAX_ACTIVITY = 30;
const MAX_IMAGES = 1000;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const progressSchema = z.object({
  version: z.literal(1),
  images: z.array(z.object({ fp: z.string().min(1).max(200), day })).catch([]),
  disposals: z
    .array(
      z.object({
        fp: z.string().min(1).max(200),
        day,
        method: z.string().min(1).max(200),
      }),
    )
    .catch([]),
  checkins: z.record(z.string(), z.array(day)).catch({}),
  activity: z
    .array(z.object({ at: z.string(), text: z.string().max(200), points: z.number().int() }))
    .catch([]),
});

export type Progress = z.infer<typeof progressSchema>;
export type ChallengeId = Challenge["id"];

export function emptyProgress(): Progress {
  return { version: 1, images: [], disposals: [], checkins: {}, activity: [] };
}

/** Local calendar day as YYYY-MM-DD. */
export function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Turns whatever was in storage into valid progress; anything missing, outdated or corrupted starts fresh. */
export function parseProgress(raw: string | null | undefined): Progress {
  if (!raw) return emptyProgress();
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return emptyProgress();
  }
  const parsed = progressSchema.safeParse(json);
  if (!parsed.success) return emptyProgress();

  const seen = new Set<string>();
  const images = parsed.data.images.filter((img) => {
    if (seen.has(img.fp)) return false;
    seen.add(img.fp);
    return true;
  });
  const checkins: Progress["checkins"] = {};
  for (const challenge of CHALLENGES) {
    const days = parsed.data.checkins[challenge.id] ?? [];
    checkins[challenge.id] = [...new Set(days)].sort().slice(0, challenge.tasks.length);
  }
  return {
    version: 1,
    images: images.slice(-MAX_IMAGES),
    disposals: parsed.data.disposals.slice(-MAX_IMAGES),
    checkins,
    activity: parsed.data.activity.slice(0, MAX_ACTIVITY),
  };
}

function withActivity(progress: Progress, now: Date, text: string, points: number) {
  return [{ at: now.toISOString(), text, points }, ...progress.activity].slice(0, MAX_ACTIVITY);
}

export type ImageAward = "awarded" | "already_awarded" | "daily_limit";

/** +10 for a distinct image, at most five per local calendar day. */
export function awardImage(
  progress: Progress,
  fingerprint: string,
  label: string,
  now: Date,
): { progress: Progress; outcome: ImageAward } {
  if (progress.images.some((img) => img.fp === fingerprint)) {
    return { progress, outcome: "already_awarded" };
  }
  const today = localDay(now);
  if (progress.images.filter((img) => img.day === today).length >= MAX_IMAGE_AWARDS_PER_DAY) {
    return { progress, outcome: "daily_limit" };
  }
  return {
    outcome: "awarded",
    progress: {
      ...progress,
      images: [...progress.images, { fp: fingerprint, day: today }],
      activity: withActivity(progress, now, `Viewed disposal advice: ${label}`, IMAGE_POINTS),
    },
  };
}

export type DisposalOutcome =
  | "awarded"
  | "already_logged"
  | "daily_limit"
  | "not_identified";

/** +20 for logging a disposal of an identified item, once per item, at most three per day. */
export function recordDisposal(
  progress: Progress,
  fingerprint: string | null,
  method: string,
  now: Date,
): { progress: Progress; outcome: DisposalOutcome } {
  if (!fingerprint) return { progress, outcome: "not_identified" };
  if (progress.disposals.some((d) => d.fp === fingerprint)) {
    return { progress, outcome: "already_logged" };
  }
  const today = localDay(now);
  if (progress.disposals.filter((d) => d.day === today).length >= MAX_DISPOSALS_PER_DAY) {
    return { progress, outcome: "daily_limit" };
  }
  return {
    outcome: "awarded",
    progress: {
      ...progress,
      disposals: [...progress.disposals, { fp: fingerprint, day: today, method }],
      activity: withActivity(progress, now, `Logged a disposal: ${method}`, DISPOSAL_POINTS),
    },
  };
}

export function challengeState(progress: Progress, challenge: Challenge, now: Date) {
  const days = progress.checkins[challenge.id] ?? [];
  const total = challenge.tasks.length;
  const done = Math.min(days.length, total);
  const completed = done >= total;
  return {
    done,
    total,
    completed,
    checkedInToday: days.includes(localDay(now)),
    /** 1-based day the person is on; stays on the last day once finished. */
    currentDay: Math.min(done + 1, total),
  };
}

export type CheckInOutcome = "checked_in" | "completed" | "already_today" | "already_finished";

/** One self-reported check-in per local calendar day: +5, and +25 once when the last day is done. */
export function checkIn(
  progress: Progress,
  challengeId: ChallengeId,
  now: Date,
): { progress: Progress; outcome: CheckInOutcome } {
  const challenge = CHALLENGES.find((c) => c.id === challengeId);
  if (!challenge) return { progress, outcome: "already_finished" };
  const state = challengeState(progress, challenge, now);
  if (state.completed) return { progress, outcome: "already_finished" };
  if (state.checkedInToday) return { progress, outcome: "already_today" };

  const days = [...(progress.checkins[challengeId] ?? []), localDay(now)];
  const finishes = days.length >= challenge.tasks.length;
  let next: Progress = {
    ...progress,
    checkins: { ...progress.checkins, [challengeId]: days },
    activity: withActivity(
      progress,
      now,
      `${challenge.title}: day ${days.length} check-in`,
      CHECKIN_POINTS,
    ),
  };
  if (finishes) {
    next = {
      ...next,
      activity: withActivity(next, now, `${challenge.title} completed`, COMPLETION_BONUS),
    };
  }
  return { progress: next, outcome: finishes ? "completed" : "checked_in" };
}

/** Points are always worked out from what was recorded, so a bonus can never be counted twice. */
export function totalPoints(progress: Progress): number {
  let points =
    progress.images.length * IMAGE_POINTS + progress.disposals.length * DISPOSAL_POINTS;
  for (const challenge of CHALLENGES) {
    const done = Math.min((progress.checkins[challenge.id] ?? []).length, challenge.tasks.length);
    points += done * CHECKIN_POINTS;
    if (done >= challenge.tasks.length) points += COMPLETION_BONUS;
  }
  return points;
}

export function earnedBadges(progress: Progress): BadgeName[] {
  const badges: BadgeName[] = [];
  if (progress.images.length >= 1) badges.push("First Upload");
  if (progress.images.length >= 5) badges.push("5 Items Sorted");
  if (progress.disposals.length >= 1) badges.push("First Disposal");
  if (progress.disposals.length >= 10) badges.push("10 Disposals");
  const finished = (id: ChallengeId) => {
    const challenge = CHALLENGES.find((c) => c.id === id);
    return !!challenge && (progress.checkins[id] ?? []).length >= challenge.tasks.length;
  };
  if (finished("sorting-starter")) badges.push("5-Day Finisher");
  if (finished("less-waste")) badges.push("10-Day Finisher");
  return badges;
}
