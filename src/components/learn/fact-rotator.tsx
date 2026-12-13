import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ClimateFact } from "@/data/climate-facts";
import { Button } from "@/components/ui/button";

export function FactRotator({ facts }: { facts: ClimateFact[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing || facts.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % facts.length), 9000);
    return () => clearInterval(id);
  }, [playing, facts.length]);

  const fact = facts[index];
  if (!fact) return null;

  const step = (delta: number) => {
    setPlaying(false);
    setIndex((i) => (i + delta + facts.length) % facts.length);
  };

  return (
    <section
      aria-label="Did you know? facts"
      className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-lift sm:p-10"
    >
      <p className="text-sm font-semibold uppercase tracking-widest text-marigold">Did You Know?</p>
      <div aria-live={playing ? "off" : "polite"} className="mt-4 min-h-44 sm:min-h-36">
        <p className="font-display text-2xl font-semibold leading-snug sm:text-3xl">{fact.text}</p>
        <p className="mt-4 text-sm text-primary-foreground/80">
          Source:{" "}
          <a
            href={fact.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-4"
          >
            {fact.source}
          </a>
        </p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? "Pause facts" : "Play facts"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Previous fact"
          onClick={() => step(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Next fact"
          onClick={() => step(1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
        <span className="ml-auto text-sm text-primary-foreground/80">
          {index + 1} of {facts.length}
        </span>
      </div>
    </section>
  );
}
