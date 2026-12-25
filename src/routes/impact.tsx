import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Award, Download, Lock, Trash2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedNumber } from "@/components/animated-number";
import { Reveal } from "@/components/reveal";
import { CHALLENGES, BADGES } from "@/data/challenges";
import {
  DISPOSAL_POINTS,
  IMAGE_POINTS,
  MAX_DISPOSALS_PER_DAY,
  LEVELS,
  levelFor,
} from "@/lib/progress/config";
import { challengeState, earnedBadges, totalPoints, type Progress } from "@/lib/progress/rules";
import { resetProgress, useProgress } from "@/lib/progress/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Green Impact — FohorToMe" },
      {
        name: "description",
        content:
          "Your self-logged waste activity: items identified, disposals logged, points, levels, badges, a progress chart and the campus challenge.",
      },
      { property: "og:title", content: "Green Impact — FohorToMe" },
      {
        property: "og:description",
        content:
          "Track your self-logged green activity: points, levels, badges and the campus challenge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GreenImpact,
});

const BADGE_HINT: Record<(typeof BADGES)[number], string> = {
  "First Upload": "View disposal advice for your first photo",
  "5 Items Sorted": "View disposal advice for five different photos",
  "First Disposal": "Log your first disposal from a result",
  "10 Disposals": "Log ten disposals in total",
  "5-Day Finisher": "Finish Waste Sorting Starter",
  "10-Day Finisher": "Finish Less Waste",
};

const WEEKDAYS_SHOWN = 7;

function levelMin(name: string): number {
  return LEVELS.find((entry) => entry.name === name)?.minPoints ?? 0;
}

/** Points earned per local day, for the last `days` days, split by kind. */
function dailyPoints(progress: Progress, days: number) {
  const byDay: {
    day: string;
    label: string;
    learning: number;
    disposals: number;
    checkins: number;
  }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const pad = (n: number) => String(n).padStart(2, "0");
    const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    byDay.push({
      day,
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      learning: progress.images.filter((img) => img.day === day).length * IMAGE_POINTS,
      disposals: progress.disposals.filter((d2) => d2.day === day).length * DISPOSAL_POINTS,
      checkins: 0,
    });
  }
  for (const challenge of CHALLENGES) {
    for (const day of progress.checkins[challenge.id] ?? []) {
      const entry = byDay.find((e) => e.day === day);
      if (entry) entry.checkins += 5;
    }
  }
  return byDay;
}

function GreenImpact() {
  const progress = useProgress();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Green Impact</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Your activity, saved in this browser only. Everything here is self-logged — nothing is sent
        anywhere, and no physical rewards are promised.
      </p>

      {!progress ? (
        <p className="mt-8 rounded-2xl border border-border bg-card p-6 text-muted-foreground">
          Loading your impact…
        </p>
      ) : (
        <Tabs defaultValue="my-impact" className="mt-8">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-auto sm:justify-center">
            <TabsTrigger value="my-impact">My Green Impact</TabsTrigger>
            <TabsTrigger value="rewards">Green Rewards</TabsTrigger>
            <TabsTrigger value="campus">Campus Challenge</TabsTrigger>
          </TabsList>

          <TabsContent value="my-impact" className="mt-6">
            <MyImpact progress={progress} />
          </TabsContent>
          <TabsContent value="rewards" className="mt-6">
            <GreenRewards progress={progress} />
          </TabsContent>
          <TabsContent value="campus" className="mt-6">
            <CampusChallenge progress={progress} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

/* ---------------- Tab 1: My Green Impact ---------------- */

function MyImpact({ progress }: { progress: Progress }) {
  const daily = useMemo(() => dailyPoints(progress, WEEKDAYS_SHOWN), [progress]);
  const maxDay = Math.max(...daily.map((d) => d.learning + d.disposals + d.checkins), 1);
  const challengeDone = CHALLENGES.filter(
    (challenge) => challengeState(progress, challenge, new Date()).completed,
  ).length;

  return (
    <div className="space-y-6">
      <Reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Items identified" numericValue={progress.images.length} />
        <StatCard label="Disposals logged by you" numericValue={progress.disposals.length} />
        <StatCard label="Green Points" numericValue={totalPoints(progress)} />
        <StatCard label="Challenges completed" value={`${challengeDone} of ${CHALLENGES.length}`} />
      </Reveal>

      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <TrendingUp className="size-5 text-primary" aria-hidden="true" />
          Last {WEEKDAYS_SHOWN} days
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Points per day, split by kind. Identification and disposal points are kept separate.
        </p>
        <div
          className="mt-6 flex h-44 items-end gap-2 sm:gap-4"
          role="img"
          aria-label={`Bar chart of points over the last ${WEEKDAYS_SHOWN} days`}
        >
          {daily.map((entry) => {
            const total = entry.learning + entry.disposals + entry.checkins;
            const height = Math.round((total / maxDay) * 100);
            return (
              <div key={entry.day} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div
                  className="flex w-full flex-col justify-end overflow-hidden rounded-t-lg bg-muted"
                  style={{ height: "100%" }}
                >
                  {total > 0 && (
                    <div
                      className="flex w-full flex-col justify-end"
                      style={{ height: `${Math.max(height, 6)}%` }}
                    >
                      {entry.learning > 0 && (
                        <div
                          className="w-full bg-secondary"
                          style={{ height: `${(entry.learning / total) * 100}%` }}
                          title={`Learning: ${entry.learning}`}
                        />
                      )}
                      {entry.checkins > 0 && (
                        <div
                          className="w-full bg-marigold"
                          style={{ height: `${(entry.checkins / total) * 100}%` }}
                          title={`Challenges: ${entry.checkins}`}
                        />
                      )}
                      {entry.disposals > 0 && (
                        <div
                          className="w-full bg-primary"
                          style={{ height: `${(entry.disposals / total) * 100}%` }}
                          title={`Disposals: ${entry.disposals}`}
                        />
                      )}
                    </div>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">{entry.label}</span>
              </div>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-secondary" aria-hidden="true" /> Learning (identified
            photos)
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-marigold" aria-hidden="true" /> Challenge check-ins
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-primary" aria-hidden="true" /> Disposals logged
          </li>
        </ul>
      </Reveal>

      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-xl font-bold">Recent activity</h2>
        {progress.activity.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Nothing yet. Identify a photo, log a disposal or check in to a challenge to get started.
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
        <ResetProgressButton />
      </Reveal>
    </div>
  );
}

function StatCard({
  label,
  value,
  numericValue,
}: {
  label: string;
  value?: string;
  numericValue?: number;
}) {
  const shown = numericValue !== undefined ? <AnimatedNumber value={numericValue} /> : value;
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold">{shown}</p>
    </div>
  );
}

function ResetProgressButton() {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <Button variant="outline" size="sm" className="mt-5" onClick={() => setConfirming(true)}>
        <Trash2 aria-hidden="true" />
        Reset all progress
      </Button>
    );
  }
  return (
    <div className="mt-5 rounded-xl border border-clay/40 bg-clay-soft p-4">
      <p className="text-sm font-semibold text-clay">Reset all progress?</p>
      <p className="mt-1 text-sm text-clay/90">
        This clears your points, badges, check-ins, disposals and activity on this device. It can't
        be undone.
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setConfirming(false)}>
          Keep my progress
        </Button>
        <Button size="sm" variant="destructive" onClick={resetProgress}>
          Yes, reset
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Tab 2: Green Rewards ---------------- */

function GreenRewards({ progress }: { progress: Progress }) {
  const certificateRef = useRef<HTMLDivElement>(null);
  const points = totalPoints(progress);
  const level = levelFor(points);
  const nextLevel = LEVELS.find((entry) => entry.minPoints > points);
  const badges = earnedBadges(progress);

  const downloadCertificate = () => {
    const node = certificateRef.current;
    if (!node) return;
    const text = node.innerText;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fohortome-green-impact-certificate.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-xl font-bold">Your level</h2>
        <p className="mt-2 font-display text-5xl font-extrabold text-primary">{level}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {points} points{" "}
          {nextLevel
            ? `— ${nextLevel.minPoints - points} more to ${nextLevel.name}`
            : "— top level reached"}
          .
        </p>
        <ProgressBar
          value={
            nextLevel
              ? Math.min(
                  100,
                  ((points - levelMin(level)) / (nextLevel.minPoints - levelMin(level))) * 100,
                )
              : 100
          }
          className="mt-4 h-3"
          aria-label="Level progress"
        />
        <ul className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
          {LEVELS.map((entry) => (
            <li
              key={entry.name}
              className={cn(
                "rounded-full px-3 py-1 font-medium",
                level === entry.name ? "bg-primary text-primary-foreground" : "bg-muted",
              )}
            >
              {entry.name} · {entry.minPoints}+ points
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Rewards are recognition only: badges and this certificate. FohorToMe promises no physical
          rewards. Environmental savings are not calculated; points track your logged activity.
        </p>
      </Reveal>

      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-xl font-bold">How points add up</h2>
        <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <li>+{IMAGE_POINTS} for viewing disposal advice for a new photo (learning points)</li>
          <li>
            +{DISPOSAL_POINTS} for each disposal you log from a result (once per item, up to{" "}
            {MAX_DISPOSALS_PER_DAY} a day)
          </li>
          <li>Learning points never count as disposals, and disposals never count as learning.</li>
        </ul>
      </Reveal>

      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-xl font-bold">Badges</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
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
      </Reveal>

      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-xl font-bold">Certificate</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Download a record of your activity. It is self-logged and not independently confirmed.
        </p>
        <div
          ref={certificateRef}
          className="mt-4 rounded-xl border-2 border-marigold bg-marigold-soft p-6 text-center text-marigold-foreground"
        >
          <p className="text-xs font-semibold uppercase tracking-widest">FohorToMe</p>
          <p className="mt-2 font-display text-2xl font-bold">Green Impact Certificate</p>
          <p className="mt-3 text-sm">
            This certifies {totalPoints(progress)} Green Points at level {level}:{" "}
            {progress.images.length} items identified, {progress.disposals.length} disposals logged,
            and all challenge activity on this device.
          </p>
          <p className="mt-3 text-xs">
            All activity is self-logged by the participant. Issued {new Date().toLocaleDateString()}
            .
          </p>
        </div>
        <Button className="mt-4" onClick={downloadCertificate}>
          <Download aria-hidden="true" />
          Download certificate
        </Button>
      </Reveal>
    </div>
  );
}

/* ---------------- Tab 3: Campus Challenge ---------------- */

const DEMO_COLLEGES = [
  { id: "college-a", name: "College A", points: 1240, participants: 18 },
  { id: "college-b", name: "College B", points: 980, participants: 14 },
  { id: "college-c", name: "College C", points: 720, participants: 9 },
] as const;

const CAMPUS_STORAGE_KEY = "fohortome-campus";

function CampusChallenge({ progress }: { progress: Progress }) {
  const [college, setCollege] = useState("");
  const [saved, setSaved] = useState("");
  useEffect(() => {
    try {
      setSaved(window.localStorage.getItem(CAMPUS_STORAGE_KEY) ?? "");
      setCollege(window.localStorage.getItem(CAMPUS_STORAGE_KEY) ?? "");
    } catch {
      // Storage unavailable: the field just starts empty.
    }
  }, []);

  const choose = (next: string) => {
    setCollege(next);
    try {
      window.localStorage.setItem(CAMPUS_STORAGE_KEY, next);
    } catch {
      // Ignore.
    }
    setSaved(next);
  };

  const yourPoints = totalPoints(progress);
  // Demo leaderboard: ranked by points per active participant.
  const demo = [...DEMO_COLLEGES].sort(
    (a, b) => b.points / b.participants - a.points / a.participants,
  );
  const yourEntry =
    saved.trim() !== ""
      ? { name: saved.trim(), points: yourPoints, participants: 1, isYou: true }
      : null;
  const leaderboard = [...demo, ...(yourEntry ? [yourEntry] : [])].sort(
    (a, b) => b.points / b.participants - a.points / a.participants,
  );

  return (
    <div className="space-y-6">
      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-xl font-bold">Your campus</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Type your college or pick one to see your contribution. Saved on this device.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={college}
            onChange={(event) => choose(event.target.value)}
            placeholder="Type your college name"
            aria-label="Your college"
            className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
          />
          {DEMO_COLLEGES.map((entry) => (
            <Button
              key={entry.id}
              size="sm"
              variant={saved === entry.name ? "default" : "outline"}
              onClick={() => choose(entry.name)}
            >
              {entry.name}
            </Button>
          ))}
        </div>
        {saved.trim() !== "" && (
          <div className="mt-5 rounded-xl bg-leaf-soft p-4">
            <p className="text-sm font-semibold">{saved.trim()} — your contribution</p>
            <ul className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
              <li>Green Points: {yourPoints}</li>
              <li>Items identified: {progress.images.length}</li>
              <li>Disposals logged: {progress.disposals.length}</li>
              <li>Level: {levelFor(yourPoints)}</li>
            </ul>
          </div>
        )}
      </Reveal>

      <Reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="rounded-xl bg-marigold-soft px-4 py-3 text-sm font-semibold text-marigold-foreground">
          Demo data: preview of the planned feature
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Participant numbers and college scores below are demo data: preview of the planned
          feature, not real measurements.
        </p>
        <h3 className="mt-4 text-lg font-bold">Leaderboard</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Ranked by points per active participant, so small campuses compete fairly.
        </p>
        <ol className="mt-4 space-y-2">
          {leaderboard.map((entry, index) => (
            <li
              key={entry.name}
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4 text-sm",
                "isYou" in entry && entry.isYou
                  ? "border-marigold bg-marigold-soft font-semibold text-marigold-foreground"
                  : "border-border bg-surface",
              )}
            >
              <span className="font-bold">
                {index + 1}. {entry.name}
              </span>
              <span className="text-muted-foreground">
                {(entry.points / entry.participants).toFixed(1)} points per participant ·{" "}
                {entry.points} points · {entry.participants}{" "}
                {entry.participants === 1 ? "participant" : "participants"}
              </span>
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  );
}
