import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  CircleAlert,
  CheckCircle2,
  ImageUp,
  Leaf,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Recycle,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CategoryPicker } from "@/components/waste/category-picker";
import { DisposalAdvice } from "@/components/waste/disposal-advice";
import { OrgCard } from "@/components/directory/org-card";
import { useLocation, sortByArea } from "@/hooks/use-area";
import { CATEGORY_LABELS, isSelectableCategory, type SelectableCategory } from "@/data/categories";
import { pickFactForDate, type ClimateFact } from "@/data/climate-facts";
import {
  NO_LISTING_TEXT,
  organisationsFor,
  rankForCategory,
  resolveArea,
} from "@/data/organisations";
import { fingerprintFile, resizeToDataUrl, validateImageFile } from "@/lib/image";
import {
  DISPOSAL_POINTS,
  MAX_DISPOSALS_PER_DAY,
  MAX_IMAGE_AWARDS_PER_DAY,
} from "@/lib/progress/config";
import type { DisposalOutcome, ImageAward } from "@/lib/progress/rules";
import { hasDisposal, logDisposal, recordImageAdvice, useProgress } from "@/lib/progress/store";
import { cn } from "@/lib/utils";
import { identifyWaste } from "@/lib/waste/identify.functions";
import type { IdentifyErrorCode, WasteAnalysis } from "@/lib/waste/schema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FohorToMe — Identify waste and dispose of it responsibly" },
      {
        name: "description",
        content:
          "Upload a photo of waste to find out what it is, how to dispose of it responsibly, and who collects it in Nepal.",
      },
      { property: "og:title", content: "FohorToMe — Identify waste and dispose of it responsibly" },
      {
        property: "og:description",
        content:
          "Small Things Make Big Change. Upload a waste photo and get clear disposal guidance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type ErrorKind = IdentifyErrorCode | "network";

type Phase =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; result: WasteAnalysis }
  | { kind: "error"; error: ErrorKind };

class InvalidImageError extends Error {}

const ERROR_TEXT: Record<ErrorKind, { title: string; body: string }> = {
  invalid_image: {
    title: "We couldn't read that image",
    body: "The file may be damaged or in a format we can't open. Try a different JPG, PNG or WEBP photo.",
  },
  network: {
    title: "Couldn't reach the server",
    body: "Check your internet connection and try again. Nothing was identified.",
  },
  ai_unavailable: {
    title: "Identification is temporarily unavailable",
    body: "The AI service didn't respond properly, so no result was produced. Please try again in a little while.",
  },
  ai_not_configured: {
    title: "Identification is temporarily unavailable",
    body: "The AI service for this site isn't set up or has run out of credit, so no result was produced.",
  },
  ai_busy: {
    title: "Identification is busy right now",
    body: "Too many requests are being handled. Wait a moment and try again.",
  },
  ai_no_answer: {
    title: "No usable answer for this photo",
    body: "The AI didn't return an answer we could trust, so no result is shown.",
  },
};

const AWARD_TEXT: Record<ImageAward, string> = {
  awarded: "+10 points for viewing disposal advice for this photo.",
  already_awarded: "You've already earned points for this photo.",
  daily_limit: `You've reached today's limit of ${MAX_IMAGE_AWARDS_PER_DAY} photo rewards. Points for new photos resume tomorrow.`,
};

function Index() {
  const identify = useServerFn(identifyWaste);
  const [location, setLocation] = useLocation();
  const [funFact, setFunFact] = useState<ClimateFact | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);
  const awardedFor = useRef<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [manual, setManual] = useState<SelectableCategory | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [award, setAward] = useState<ImageAward | null>(null);
  const [disposeOutcome, setDisposeOutcome] = useState<DisposalOutcome | null>(null);

  useEffect(() => {
    setFunFact(pickFactForDate(new Date()));
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const resetOutcome = () => {
    requestRef.current += 1;
    awardedFor.current = null;
    setPhase({ kind: "idle" });
    setFingerprint(null);
    setManual(null);
    setPickerOpen(false);
    setAward(null);
    setDisposeOutcome(null);
  };

  const chooseFile = (next: File | undefined) => {
    if (!next) return;
    const problem = validateImageFile(next);
    resetOutcome();
    if (problem) {
      setFile(null);
      setFileError(problem);
      return;
    }
    setFileError(null);
    setFile(next);
  };

  const removeFile = () => {
    resetOutcome();
    setFile(null);
    setFileError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const mutation = useMutation({
    mutationFn: async ({ image }: { image: File; request: number }) => {
      let dataUrl: string;
      try {
        dataUrl = await resizeToDataUrl(image);
      } catch {
        throw new InvalidImageError();
      }
      const fp = await fingerprintFile(image);
      const response = await identify({ data: { image: dataUrl } });
      return { response, fp };
    },
    onSuccess: ({ response, fp }, { request }) => {
      if (request !== requestRef.current) return;
      if (response.ok) {
        setFingerprint(fp);
        setPhase({ kind: "result", result: response.result });
        setPickerOpen(response.result.status !== "ok");
      } else {
        setPhase({ kind: "error", error: response.error });
        setPickerOpen(response.error !== "invalid_image");
      }
    },
    onError: (error, { request }) => {
      if (request !== requestRef.current) return;
      const invalid = error instanceof InvalidImageError;
      setPhase({ kind: "error", error: invalid ? "invalid_image" : "network" });
      setPickerOpen(!invalid);
    },
  });

  const onIdentify = () => {
    if (!file || phase.kind === "loading") return;
    const problem = validateImageFile(file);
    if (problem) {
      setFileError(problem);
      return;
    }
    resetOutcome();
    const request = requestRef.current;
    setPhase({ kind: "loading" });
    mutation.mutate({ image: file, request });
  };

  const result = phase.kind === "result" ? phase.result : null;
  const aiCategory =
    result?.status === "ok" && isSelectableCategory(result.category) ? result.category : null;
  const category = manual ?? aiCategory;

  // Points: only when advice is shown for a photo the AI actually analysed, once per photo.
  useEffect(() => {
    if (!category || !fingerprint || phase.kind !== "result") return;
    if (awardedFor.current === fingerprint) return;
    awardedFor.current = fingerprint;
    setAward(recordImageAdvice(fingerprint, CATEGORY_LABELS[category]));
  }, [category, fingerprint, phase.kind]);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  };

  const selectManual = (next: SelectableCategory) => {
    setManual(next);
    setPickerOpen(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-2xl">
        <p className="text-lg font-bold text-leaf">
          You sort it. We reward it. The Earth thanks you.
        </p>
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Small Things Make Big Change.
        </p>
        <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] sm:text-5xl">
          Not sure where your waste goes? Show us a photo.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          FohorToMe identifies the item, then tells you how to prepare it, dispose of it
          responsibly, and who may collect it.
        </p>
      </div>

      {funFact && (
        <section
          className="relative mt-8 flex min-h-[32vh] items-center overflow-hidden rounded-3xl border border-leaf/20 bg-leaf-soft p-7 shadow-lift sm:p-10 lg:min-h-[40vh] lg:p-14"
          aria-labelledby="earth-fact-title"
        >
          <Leaf
            className="pointer-events-none absolute -right-8 -top-10 size-64 rotate-12 text-leaf/10 sm:size-80"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-5xl">
            <h2
              id="earth-fact-title"
              className="font-display text-3xl font-extrabold tracking-tight text-leaf sm:text-4xl"
            >
              Earth Fact of the Day
            </h2>
            <p className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.5rem]">
              {funFact.text}
            </p>
            <p className="mt-6 text-sm text-muted-foreground sm:text-base">
              Source:{" "}
              <a
                href={funFact.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline underline-offset-4"
              >
                {funFact.source}
              </a>
            </p>
          </div>
        </section>
      )}

      <HowItWorks />

      <div className="mt-8 max-w-xl">
        <label htmlFor="location-input" className="text-sm font-semibold">
          <MapPin className="mr-1 inline size-4 text-muted-foreground" aria-hidden="true" />
          Your location
        </label>
        <input
          id="location-input"
          type="text"
          value={location}
          placeholder="e.g. Banasthali, Kupondole, Bhaktapur"
          className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
          onChange={(event) => setLocation(event.target.value)}
        />
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <section
          aria-label="Upload a waste photo"
          className="rounded-2xl border border-border bg-card p-4 shadow-lift sm:p-6 lg:sticky lg:top-24"
        >
          <input
            ref={inputRef}
            id="waste-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />

          {file && previewUrl ? (
            <div>
              <div className="overflow-hidden rounded-xl border border-border bg-muted">
                <img
                  src={previewUrl}
                  alt="Your selected waste photo"
                  className="mx-auto max-h-96 w-full object-contain"
                />
              </div>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <p className="min-w-0 truncate text-sm text-muted-foreground">{file.name}</p>
                <Button type="button" variant="outline" size="sm" onClick={removeFile}>
                  <Trash2 aria-hidden="true" />
                  Remove photo
                </Button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "mt-4 flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors",
                dragging ? "border-primary bg-leaf-soft" : "border-input bg-surface",
              )}
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <ImageUp className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-xl font-bold">Drag a photo here</p>
              <p className="mt-1 text-sm text-muted-foreground">JPG, PNG or WEBP, up to 10 MB</p>
              <Button asChild variant="outline" className="mt-5">
                <label htmlFor="waste-photo">Choose a photo</label>
              </Button>
            </div>
          )}

          <p className="mt-3 text-center text-sm text-muted-foreground">
            Works best with one item, in good light
          </p>

          {fileError && (
            <p
              role="alert"
              className="mt-3 flex gap-2 rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {fileError}
            </p>
          )}

          <Button
            type="button"
            size="lg"
            className="mt-4 h-12 w-full text-base"
            disabled={!file || phase.kind === "loading"}
            onClick={onIdentify}
          >
            {phase.kind === "loading" ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <ScanSearch aria-hidden="true" />
            )}
            {phase.kind === "loading" ? "Identifying…" : "Identify"}
          </Button>

          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Don't upload photos of people or private documents.
          </p>
          <p className="mt-1 pl-6 text-xs text-muted-foreground">
            Your photo is only sent for identification when you press Identify.
          </p>
        </section>

        <section aria-label="Result" aria-live="polite" className="min-w-0 space-y-6">
          {phase.kind === "loading" && (
            <div
              role="status"
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-6"
            >
              <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
              <div>
                <p className="font-semibold">Looking at your photo…</p>
                <p className="text-sm text-muted-foreground">This usually takes a few seconds.</p>
              </div>
            </div>
          )}

          {phase.kind === "error" && (
            <div role="alert" className="rounded-2xl border border-clay/40 bg-clay-soft p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-clay">
                <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
                {ERROR_TEXT[phase.error].title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed">{ERROR_TEXT[phase.error].body}</p>
              {phase.error !== "invalid_image" && (
                <p className="mt-2 text-sm leading-relaxed">
                  You can try again, or choose a category yourself to see disposal guidance.
                </p>
              )}
            </div>
          )}

          {result && <ResultCard result={result} manual={manual} previewUrl={previewUrl} />}

          {(phase.kind === "result" ||
            (phase.kind === "error" && phase.error !== "invalid_image")) && (
            <div className="rounded-2xl border border-border bg-card p-5">
              {pickerOpen ? (
                <CategoryPicker
                  value={category}
                  onChange={selectManual}
                  label={
                    category
                      ? "Choose the correct category"
                      : "Choose a category to see disposal guidance"
                  }
                />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Guidance below is for{" "}
                    <span className="font-semibold text-foreground">
                      {category ? CATEGORY_LABELS[category] : "no category yet"}
                    </span>
                    {manual ? " (Selected by you)." : "."}
                  </p>
                  <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
                    Wrong result? Change category
                  </Button>
                </div>
              )}
              {manual && aiCategory && manual !== aiCategory && (
                <button
                  type="button"
                  className="mt-3 text-sm font-medium text-primary underline underline-offset-4"
                  onClick={() => {
                    setManual(null);
                    setPickerOpen(false);
                  }}
                >
                  Go back to the AI result ({CATEGORY_LABELS[aiCategory]})
                </button>
              )}
            </div>
          )}

          {category && phase.kind === "result" && <MatchingOrganisations category={category} />}

          {category && phase.kind !== "loading" && phase.kind !== "idle" && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
              {award && (
                <p
                  data-testid="award-note"
                  className={cn(
                    "mb-5 rounded-lg px-3 py-2 text-sm font-medium",
                    award === "awarded"
                      ? "bg-marigold-soft text-marigold-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {AWARD_TEXT[award]}
                </p>
              )}
              <DisposalAdvice category={category} />
              {fingerprint && (
                <DisposeSection
                  fingerprint={fingerprint}
                  category={category}
                  outcome={disposeOutcome}
                  onOutcome={setDisposeOutcome}
                />
              )}
            </div>
          )}

          {category && phase.kind === "result" && <TopPicks category={category} />}
        </section>
      </div>

      <section className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-2xl font-bold">About FohorToMe</h2>
        <div className="mt-4 grid gap-4 text-sm leading-relaxed sm:grid-cols-3">
          <p>
            <span className="font-semibold">The problem:</span> Waste is often mixed and people are
            unsure where it should go.
          </p>
          <p>
            <span className="font-semibold">Our solution:</span> Identify waste, learn how to
            prepare it and find responsible disposal options.
          </p>
          <p>
            <span className="font-semibold">Slogan:</span> You sort it. We reward it. The Earth
            thanks you.
          </p>
        </div>
      </section>
    </div>
  );
}

function MatchingOrganisations({ category }: { category: SelectableCategory }) {
  const [location] = useLocation();
  const area = location.trim() ? resolveArea(location) : null;
  const orgs = sortByArea(organisationsFor(category), area);

  return (
    <section>
      <h3 className="text-base font-bold">
        Organisations that may collect {CATEGORY_LABELS[category]}
      </h3>
      {area && (
        <p className="mt-1 text-sm text-muted-foreground">
          Organisations in or serving {area} are shown first.
        </p>
      )}
      <div className="mt-3 space-y-3">
        {orgs.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            {NO_LISTING_TEXT}
          </p>
        ) : (
          orgs.map((org) => <OrgCard key={org.id} org={org} />)
        )}
      </div>
    </section>
  );
}

function TopPicks({ category }: { category: SelectableCategory }) {
  const [location] = useLocation();
  const area = location.trim() ? resolveArea(location) : null;
  const picks = rankForCategory(category, area).slice(0, 2);
  if (picks.length === 0) {
    return (
      <section
        className="rounded-2xl border border-border bg-card p-5 sm:p-7"
        data-testid="top-picks"
      >
        <h3 className="text-xl font-bold">Top disposal options</h3>
        <p className="mt-2 text-sm text-muted-foreground">No listing for your area yet</p>
      </section>
    );
  }

  return (
    <section
      className="rounded-2xl border border-border bg-card p-5 sm:p-7"
      data-testid="top-picks"
    >
      <h3 className="text-xl font-bold">
        {picks.length === 1 ? "Top option for you" : "Top 2 options for you"}
      </h3>
      <p className="mt-2 text-sm font-semibold">
        Call ahead, and keep waste clean, dry and separated
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Ranked from our directory: accepts {CATEGORY_LABELS[category].toLowerCase()}
        {area ? `, serves ${area}` : ""}, pickup where offered, then contact details.
      </p>
      {location.trim() === "" && (
        <p className="mt-2 rounded-lg bg-marigold-soft px-3 py-2 text-sm text-marigold-foreground">
          Your location is empty, so these are ranked by waste type and contact options.
        </p>
      )}
      {location.trim() !== "" && !area && (
        <p className="mt-2 rounded-lg bg-marigold-soft px-3 py-2 text-sm text-marigold-foreground">
          We don't recognise "{location.trim()}" yet, so these are ranked by waste type and contact
          options. Try a neighbourhood such as Banasthali, Kupondole or Sanothimi.
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {picks.map(({ org, reasons }, index) => (
          <li
            key={org.id}
            className="rounded-xl border border-border bg-surface p-4"
            data-testid={index === 0 ? "top-pick-first" : undefined}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">
                {index + 1}. {org.name}
              </p>
              <div className="flex flex-wrap gap-2">
                {org.contact && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${org.contact.replace(/[^\d+]/g, "")}`}>
                      <Phone aria-hidden="true" />
                      Call
                    </a>
                  </Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${org.name}, ${org.location}`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation aria-hidden="true" />
                    Directions
                  </a>
                </Button>
              </div>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 shrink-0 text-leaf" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

const FALLBACK_DISPOSAL_METHODS = [
  "Municipal / ward collection",
  "Local scrapper (kabadi)",
  "Reused at home",
  "Other",
];

function DisposeSection({
  fingerprint,
  category,
  outcome,
  onOutcome,
}: {
  fingerprint: string | null;
  category: SelectableCategory;
  outcome: DisposalOutcome | null;
  onOutcome: (outcome: DisposalOutcome) => void;
}) {
  const progress = useProgress();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState("");
  const already = hasDisposal(progress ?? null, fingerprint);
  const options = [
    ...organisationsFor(category).map((org) => org.name),
    ...FALLBACK_DISPOSAL_METHODS,
  ];

  const submit = () => {
    if (!method) return;
    onOutcome(logDisposal(fingerprint, method));
    setOpen(false);
  };

  return (
    <div
      className="mt-6 rounded-xl border border-border bg-leaf-soft p-4"
      data-testid="dispose-section"
    >
      {already ? (
        <p className="flex items-center gap-2 text-sm font-medium text-leaf">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Disposal logged for this item. Points are on your Green Impact page.
        </p>
      ) : outcome === "daily_limit" ? (
        <p className="text-sm font-medium text-marigold-foreground">
          You've reached today's limit of {MAX_DISPOSALS_PER_DAY} disposal rewards. You can still
          log the disposal tomorrow; new rewards resume then.
        </p>
      ) : (
        <>
          <p className="text-sm leading-relaxed">
            Disposed of this item? Log it and earn +{DISPOSAL_POINTS} points — once per item, up to{" "}
            {MAX_DISPOSALS_PER_DAY} a day.
          </p>
          <Button type="button" className="mt-3" onClick={() => setOpen(true)}>
            <Recycle aria-hidden="true" />I disposed of this
          </Button>
          {outcome === "not_identified" && (
            <p className="mt-2 text-xs text-muted-foreground">
              Only items identified from a photo can earn disposal points.
            </p>
          )}
        </>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How did you dispose of it?</DialogTitle>
            <DialogDescription>
              Pick the organisation or method you used. This is self-logged and stays on this
              device.
            </DialogDescription>
          </DialogHeader>
          <RadioGroup value={method} onValueChange={setMethod} className="grid gap-2">
            {options.map((option) => (
              <Label
                key={option}
                htmlFor={`method-${option}`}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 text-sm font-normal transition-colors hover:bg-secondary"
              >
                <RadioGroupItem value={option} id={`method-${option}`} />
                {option}
              </Label>
            ))}
          </RadioGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={submit} disabled={!method}>
              Log disposal (+{DISPOSAL_POINTS})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      title: "Upload a photo",
      body: "Choose one clear photo of the item you want to sort.",
    },
    {
      title: "AI identifies the waste",
      body: "The AI suggests what it is and which category it belongs to.",
    },
    {
      title: "Get disposal advice and your top pick",
      body: "Learn how to prepare it and find a suitable local option.",
    },
  ];
  return (
    <section className="mt-8" aria-labelledby="how-it-works-title">
      <h2 id="how-it-works-title" className="text-2xl font-bold">
        How it works
      </h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-marigold font-display text-lg font-bold text-marigold-foreground">
              {index + 1}
            </span>
            <div className="min-w-0">
              <h3 className="font-bold">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ResultCard({
  result,
  manual,
  previewUrl,
}: {
  result: WasteAnalysis;
  manual: SelectableCategory | null;
  previewUrl: string | null;
}) {
  const heading =
    result.status === "ok"
      ? (result.itemName ?? "Identified item")
      : result.status === "unsure"
        ? "Which type of waste is this?"
        : "This doesn't look like waste";
  const shownCategory = manual ?? result.category;

  return (
    <article
      className="rounded-2xl border border-border bg-card p-5 sm:p-7"
      data-testid="result-card"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Uploaded waste photo"
            className="size-20 rounded-xl border border-border object-cover sm:size-24"
          />
        )}
        <div className="min-w-0">
          <p
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
              result.status === "ok"
                ? "bg-leaf-soft text-leaf"
                : "bg-marigold-soft text-marigold-foreground",
            )}
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            {result.status === "ok"
              ? "Identified by AI"
              : result.status === "unsure"
                ? "Needs your input"
                : "AI: not waste"}
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{heading}</h2>
        </div>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Item
          </dt>
          <dd className="mt-1 font-medium">{result.itemName ?? "Not identified"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Waste category
          </dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 font-medium">
            {CATEGORY_LABELS[shownCategory]}
            {manual ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">
                <UserRound className="size-3" aria-hidden="true" />
                Selected by you
              </span>
            ) : (
              result.status === "ok" && (
                <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-xs font-semibold text-leaf">
                  Identified by AI
                </span>
              )
            )}
          </dd>
          {manual && result.category !== "unidentified" && manual !== result.category && (
            <p className="mt-1 text-xs text-muted-foreground">
              AI suggested: {CATEGORY_LABELS[result.category]}
            </p>
          )}
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Material
          </dt>
          <dd className="mt-1 font-medium">{result.material ?? "Not identified"}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Why the AI thinks so
          </dt>
          <dd className="mt-1 leading-relaxed">{result.reason}</dd>
        </div>
      </dl>
    </article>
  );
}
