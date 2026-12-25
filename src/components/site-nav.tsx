import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Camera, Leaf, MapPin, Trophy } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { totalPoints } from "@/lib/progress/rules";
import { AnimatedNumber } from "@/components/animated-number";
import { LeafBurst } from "@/components/leaf-burst";

const NAV = [
  { to: "/", label: "Home", icon: Camera },
  { to: "/directory", label: "Directory", icon: MapPin },
  { to: "/impact", label: "Green Impact", icon: Leaf },
  { to: "/challenges", label: "Challenges", icon: Trophy },
  { to: "/learn", label: "Learn", icon: BookOpen },
] as const;

export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path
        d="M46 14c-17 0-28 9-28 22 0 3 .7 5.6 2 8 4-10 11-17 20-21-7 6-13 14-16 25 2 1 4.5 2 7.5 2C43 50 50 38 46 14z"
        className="fill-marigold"
      />
    </svg>
  );
}

function PointsChip() {
  const progress = useProgress();
  const points = progress ? totalPoints(progress) : 0;
  const previous = useRef<number | null>(null);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (!progress) {
      previous.current = null;
      return;
    }
    if (previous.current !== null && points > previous.current) setBurst(points);
    previous.current = points;
  }, [points, progress]);

  return (
    <Link
      to="/challenges"
      className="motion-button relative inline-flex h-9 min-w-20 items-center justify-center gap-1.5 overflow-visible rounded-full bg-marigold-soft px-3 text-sm font-semibold text-marigold-foreground"
      aria-label="Your points"
    >
      <Trophy className="size-4" aria-hidden="true" />
      <span data-testid="header-points">
        {progress ? <AnimatedNumber value={points} /> : "–"}
      </span>
      <span className="font-normal">pts</span>
      {burst > 0 && <LeafBurst key={burst} />}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <Logo className="size-9 shrink-0" />
            <span className="font-display text-xl font-bold tracking-tight">FohorToMe</span>
          </Link>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="nav-link rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "nav-link-active bg-secondary text-foreground" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto md:ml-2">
            <PointsChip />
          </div>
        </div>
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card md:hidden"
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="nav-link flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground"
            activeProps={{ className: "nav-link-active text-primary" }}
          >
            <item.icon className="size-5" aria-hidden="true" />
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-semibold text-foreground">FohorToMe</span> — Small Things Make Big
          Change.
        </p>
        <p>Prototype. Guidance is general; local rules and services may differ.</p>
      </div>
    </footer>
  );
}
