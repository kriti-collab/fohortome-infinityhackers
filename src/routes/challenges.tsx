import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Award, Check, Lock, RotateCcw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  BADGES,
  CHALLENGES,
  CHECKIN_POINTS,
  COMPLETION_BONUS,
  type Challenge,
} from "@/data/challenges";
import {
  IMAGE_POINTS,
  MAX_IMAGE_AWARDS_PER_DAY,
  challengeState,
  earnedBadges,
  totalPoints,
  type Progress as ProgressData,
} from "@/lib/progress/rules";
import { recordCheckIn, resetProgress, useProgress } from "@/lib/progress/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/challenges")({
  head: () => ({
    meta: [
      { title: "Challenges and points — FohorToMe" },
      {
        name: "description",
        content:
          "Take the 5-day Waste Sorting Starter or the 10-day Less Waste challenge, check in daily and collect points and badges.",
      },
      { property: "og:title", content: "Challenges and points — FohorToMe" },
      {
        property: "og:description",
        content: "Simple daily waste challenges with points and badges, saved on your device.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Challenges,
});

const BADGE_HINT: Record<(typeof BADGES)[number], string> = {
  "First Upload": "View disposal advice for your first photo",
  "5 Items Sorted": "View disposal advice for five different photos",
  "First Disposal": "Log your first disposal on the Green Impact page",
  "10 Disposals": "Log ten disposals in total",
  "5-Day Finisher": "Finish Waste Sorting Starter",
  "10-Day Finisher": "Finish Less Waste",
};

function Challenges() {
  const progress = useProgress();
  // Re-read the clock every minute so a new day unlocks without a reload.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Challenges</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        One small task a day. Check in when you've done it and watch your points add up.
      </p>

      {!progress || !now ? (
        <p className="mt-8 rounded-2xl border border-border bg-card p-6 text-muted-foreground">
          Loading your progress…
        </p>
      ) : (
        <Dashboard progress={progress} now={now} />
      )}
    </div>
  );
}

function Dashboard({ progress, now }: { progress: ProgressData; now: Date }) {
  const badges = earnedBadges(progress);

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
      <div className="space-y-6">
        {CHALLENGES.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} progress={progress} now={now} />
        ))}
      </div>

      <aside className="space-y-6">
        <section className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-lift">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-marigold">
            Total points
          </h2>
          <p className="mt-2 font-display text-6xl font-extrabold" data-testid="total-points">
            {totalPoints(progress)}
          </p>
          <ul className="mt-4 space-y-1 text-sm text-primary-foreground/85">
            <li>
              +{IMAGE_POINTS} for viewing disposal advice for a new photo (up to{" "}
              {MAX_IMAGE_AWARDS_PER_DAY} a day)
            </li>
            <li>+{CHECKIN_POINTS} for each daily check-in</li>
            <li>+{COMPLETION_BONUS} for finishing a challenge</li>
          </ul>
          <p className="mt-4 text-xs text-primary-foreground/70">
            Points track your activity here. They are not a measure of carbon saved or
            environmental impact.
          </p>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">Badges</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {BADGES.map((badge) => {
              const earned = badges.includes(badge);
              return (
                <li
                  key={badge}
                  className={cn(
                    "rounded-xl border p-3 text-sm",
                    earned
                      ? "border-marigold bg-marigold-soft text-marigold-foreground"
                      : "border-dashed border-border text-muted-foreground",
                  )}
                >
                  {earned ? (
                    <Award className="size-5" aria-hidden="true" />
                  ) : (
                    <Lock className="size-5" aria-hidden="true" />
                  )}
                  <p className="mt-2 font-semibold">{badge}</p>
                  <p className="mt-0.5 text-xs">{earned ? "Earned" : BADGE_HINT[badge]}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">Recent activity</h2>
          {progress.activity.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing yet. Identify a photo or check in to a challenge to get started.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {progress.activity.slice(0, 8).map((entry, index) => (
                <li
                  key={`${entry.at}-${index}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{entry.text}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(entry.at).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <span className="font-semibold text-primary">+{entry.points}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <RotateCcw aria-hidden="true" />
              Reset progress
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset all progress?</AlertDialogTitle>
              <AlertDialogDescription>
                This clears your points, badges, challenge check-ins and activity on this device. It
                can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my progress</AlertDialogCancel>
              <AlertDialogAction onClick={resetProgress}>Yes, reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <p className="text-xs text-muted-foreground">
          Progress is saved in this browser only. Check-ins are self-reported.
        </p>
      </aside>
    </div>
  );
}

function ChallengeCard({
  challenge,
  progress,
  now,
}: {
  challenge: Challenge;
  progress: ProgressData;
  now: Date;
}) {
  const state = challengeState(progress, challenge, now);
  const task = challenge.tasks[state.currentDay - 1];

  return (
    <section
      className="rounded-2xl border border-border bg-card p-5 sm:p-7"
      aria-labelledby={`${challenge.id}-title`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={`${challenge.id}-title`} className="text-2xl font-bold">
            {challenge.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{challenge.description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-sm font-semibold">
          {state.total} days
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm font-medium">
          <span>
            {state.completed ? "Completed" : `Day ${state.currentDay} of ${state.total}`}
          </span>
          <span className="text-muted-foreground">
            {state.done} of {state.total} check-ins
          </span>
        </div>
        <Progress
          value={(state.done / state.total) * 100}
          className="mt-2 h-3"
          aria-label={`${challenge.title} progress`}
        />
      </div>

      {state.completed ? (
        <div className="mt-5 rounded-xl bg-marigold-soft p-4 text-marigold-foreground">
          <p className="font-bold">Challenge complete — {challenge.badge} badge earned.</p>
          <p className="mt-1 text-sm">The +{COMPLETION_BONUS} completion bonus has been added.</p>
        </div>
      ) : (
        <div className="mt-5 rounded-xl bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {state.checkedInToday ? `Next: day ${state.currentDay}` : `Today: day ${state.currentDay}`}
          </p>
          <p className="mt-1 font-medium leading-relaxed">{task}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={state.checkedInToday}
              onClick={() => recordCheckIn(challenge.id)}
            >
              <Check aria-hidden="true" />
              {state.checkedInToday ? "Checked in today" : `I did it — check in (+${CHECKIN_POINTS})`}
            </Button>
            {state.checkedInToday && (
              <p className="text-sm text-muted-foreground">
                Come back tomorrow for the next task.
              </p>
            )}
          </div>
        </div>
      )}

      <ol className="mt-5 space-y-1.5">
        {challenge.tasks.map((item, index) => {
          const done = index < state.done;
          return (
            <li key={item} className="flex gap-3 text-sm">
              <span
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3" aria-hidden="true" /> : index + 1}
              </span>
              <span className={cn("leading-relaxed", done && "text-muted-foreground line-through")}>
                {item}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
