import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  CircleAlert,
  CheckCircle2,
  ImageUp,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Recycle,
  Globe,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  X,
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
import { CLIMATE_FACTS, type ClimateFact } from "@/data/climate-facts";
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
import { categoriesForPhotos, effectiveCategory } from "@/lib/waste/photo-results";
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

const MAX_PHOTOS = 5;

type ErrorKind = IdentifyErrorCode | "network";

type ItemState =
  | { status: "pending" }
  | { status: "loading" }
  | {
      status: "result";
      result: WasteAnalysis;
      fingerprint: string;
      manual: SelectableCategory | null;
      pickerOpen: boolean;
    }
  | { status: "error"; error: ErrorKind };

interface PhotoItem {
  id: string;
  file: File;
  previewUrl: string;
}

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
  // Same fact all day, different tomorrow: chosen by the calendar date.
  const [funFact, setFunFact] = useState<ClimateFact | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);
  const awardedFor = useRef<Set<string>>(new Set());

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [items, setItems] = useState<Record<string, ItemState>>({});
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [awards, setAwards] = useState<string[]>([]);

  useEffect(() => {
    if (CLIMATE_FACTS.length === 0) return;
    const dayNumber = Math.floor(Date.now() / 86_400_000);
    setFunFact(CLIMATE_FACTS[dayNumber % CLIMATE_FACTS.length] ?? null);
  }, []);

  useEffect(
    () => () => {
      for (const photo of photos) URL.revokeObjectURL(photo.previewUrl);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const identifying = Object.values(items).some((item) => item.status === "loading");
  const anyStarted = Object.values(items).some((item) => item.status !== "pending");

  const clearResults = () => {
    requestRef.current += 1;
    awardedFor.current = new Set();
    setItems(Object.fromEntries(photos.map((photo) => [photo.id, { status: "pending" }])));
    setAwards([]);
  };

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const problems: string[] = [];
    const accepted: PhotoItem[] = [];
    for (const file of Array.from(list)) {
      if (photos.length + accepted.length >= MAX_PHOTOS) {
        problems.push(`Up to ${MAX_PHOTOS} photos at a time.`);
        break;
      }
      const problem = validateImageFile(file);
      if (problem) {
        problems.push(`${file.name}: ${problem}`);
        continue;
      }
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    setFileError(problems.length > 0 ? problems.join(" ") : null);
    if (accepted.length === 0) return;
    setPhotos((prev) => [...prev, ...accepted]);
    setItems((prev) => ({
      ...prev,
      ...Object.fromEntries(accepted.map((photo) => [photo.id, { status: "pending" }])),
    }));
  };

  const removePhoto = (id: string) => {
    const photo = photos.find((entry) => entry.id === id);
    if (photo) URL.revokeObjectURL(photo.previewUrl);
    setPhotos((prev) => prev.filter((entry) => entry.id !== id));
    setItems((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setFileError(null);
  };

  const removeAllPhotos = () => {
    for (const photo of photos) URL.revokeObjectURL(photo.previewUrl);
    requestRef.current += 1;
    awardedFor.current = new Set();
    setPhotos([]);
    setItems({});
    setAwards([]);
    setFileError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const setManualCategory = (id: string, category: SelectableCategory) => {
    setItems((prev) => {
      const item = prev[id];
      if (!item || item.status !== "result") return prev;
      return { ...prev, [id]: { ...item, manual: category, pickerOpen: false } };
    });
  };

  const setPickerOpen = (id: string, open: boolean) => {
    setItems((prev) => {
      const item = prev[id];
      if (!item || item.status !== "result") return prev;
      return { ...prev, [id]: { ...item, pickerOpen: open } };
    });
  };

  // One photo at a time; a failed photo never blocks the rest of the batch.
  const onIdentify = async () => {
    if (identifying || photos.length === 0) return;
    const request = requestRef.current + 1;
    requestRef.current = request;
    setFileError(null);
    setAwards([]);
    for (const photo of photos) {
      if (request !== requestRef.current) return;
      const current = items[photo.id];
      if (current && current.status !== "pending") continue;

      setItems((prev) => ({ ...prev, [photo.id]: { status: "loading" } }));
      try {
        let dataUrl: string;
        try {
          dataUrl = await resizeToDataUrl(photo.file);
        } catch {
          throw new InvalidImageError();
        }
        const fp = await fingerprintFile(photo.file);
        const response = await identify({ data: { image: dataUrl } });
        if (request !== requestRef.current) return;
        if (response.ok) {
          setItems((prev) => ({
            ...prev,
            [photo.id]: {
              status: "result",
              result: response.result,
              fingerprint: fp,
              manual: null,
              pickerOpen: response.result.status !== "ok",
            },
          }));
        } else {
          setItems((prev) => ({
            ...prev,
            [photo.id]: { status: "error", error: response.error },
          }));
        }
      } catch (error) {
        if (request !== requestRef.current) return;
        const invalid = error instanceof InvalidImageError;
        setItems((prev) => ({
          ...prev,
          [photo.id]: { status: "error", error: invalid ? "invalid_image" : "network" },
        }));
      }
    }
  };

  // Points: only when advice is shown for a photo the AI actually analysed, once per photo.
  useEffect(() => {
    for (const [id, item] of Object.entries(items)) {
      if (item.status !== "result") continue;
      if (awardedFor.current.has(item.fingerprint)) continue;
      const category = effectiveCategory(item);
      if (!category) continue;
      awardedFor.current.add(item.fingerprint);
      const note = AWARD_TEXT[recordImageAdvice(item.fingerprint, CATEGORY_LABELS[category])];
      setAwards((prev) => (prev.includes(note) ? prev : [...prev, note]));
      void id;
    }
  }, [items]);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const shownCategories = categoriesForPhotos(
    Object.values(items).filter((item): item is Extract<ItemState, { status: "result" }> => {
      return item.status === "result";
    }),
  );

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
          className="reveal mt-6 rounded-2xl border border-border bg-leaf-soft p-6 sm:p-8"
          aria-label="Earth fact of the day"
        >
          <p className="text-lg font-bold">
            <span className="fact-icon mr-1 inline-block" aria-hidden="true">
              🌍
            </span>{" "}
            Earth Fact of the Day
          </p>
          <p className="mt-3 font-display text-xl font-semibold leading-snug sm:text-2xl">
            {funFact.text}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Source:{" "}
            <a
              href={funFact.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4"
            >
              {funFact.source}
            </a>
          </p>
        </section>
      )}

      <div
        className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4"
        aria-label="How it works"
      >
        {["Upload", "Learn", "Dispose", "Earn"].map((step, index) => (
          <div key={step} className="contents">
            {index > 0 && (
              <span className="text-muted-foreground" aria-hidden="true">
                →
              </span>
            )}
            <span className="font-semibold">{step}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <section
          aria-label="Upload waste photos"
          className="rounded-2xl border border-border bg-card p-4 shadow-lift sm:p-6 lg:sticky lg:top-24"
        >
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

          <input
            ref={inputRef}
            id="waste-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(event) => {
              addFiles(event.target.files);
              if (inputRef.current) inputRef.current.value = "";
            }}
          />

          {photos.length === 0 ? (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "upload-box mt-4 flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center",
                dragging ? "upload-box-dragging border-primary" : "border-input bg-surface",
              )}
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <ImageUp className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-xl font-bold">Drag photos here</p>
              <p className="mt-1 text-sm text-muted-foreground">JPG, PNG or WEBP, up to 10 MB</p>
              <Button asChild variant="outline" className="motion-button mt-5">
                <label htmlFor="waste-photo">Choose photos</label>
              </Button>
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className="mt-4"
            >
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-label="Selected photos">
                {photos.map((photo, index) => (
                  <li
                    key={photo.id}
                    className="result-enter relative overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <img
                      src={photo.previewUrl}
                      alt={`Waste photo ${index + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                    {items[photo.id]?.status === "loading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/70">
                        <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow hover:bg-clay-soft hover:text-clay"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <li>
                    <label
                      htmlFor="waste-photo"
                      className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input bg-surface text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                    >
                      <ImageUp className="size-5" aria-hidden="true" />
                      Add photo
                    </label>
                  </li>
                )}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="min-w-0 text-sm text-muted-foreground">
                  {photos.length} of {MAX_PHOTOS} photos
                </p>
                <Button type="button" variant="outline" size="sm" onClick={removeAllPhotos}>
                  <Trash2 aria-hidden="true" />
                  Remove all
                </Button>
              </div>
            </div>
          )}

          <p className="mt-3 text-center text-sm text-muted-foreground">
            Up to {MAX_PHOTOS} photos at a time — one item per photo, in good light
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
            className="motion-button mt-4 h-12 w-full text-base"
            disabled={photos.length === 0 || identifying}
            onClick={onIdentify}
          >
            {identifying ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <ScanSearch aria-hidden="true" />
            )}
            {identifying
              ? "Identifying…"
              : anyStarted
                ? "Identify remaining"
                : `Identify ${photos.length > 1 ? `all ${photos.length} photos` : "photo"}`}
          </Button>

          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Don't upload photos of people or private documents.
          </p>
          <p className="mt-1 pl-6 text-xs text-muted-foreground">
            Your photos are only sent for identification when you press Identify.
          </p>
        </section>

        <section aria-label="Result" aria-live="polite" className="min-w-0 space-y-6">
          {photos.length === 0 && <HowItWorks />}

          {identifying && (
            <div
              role="status"
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-6"
            >
              <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
              <div>
                <p className="font-semibold">Looking at your photos…</p>
                <p className="text-sm text-muted-foreground">
                  One photo at a time — this usually takes a few seconds each.
                </p>
              </div>
            </div>
          )}

          {photos.map((photo, index) => {
            const item = items[photo.id];
            if (!item || item.status === "pending" || item.status === "loading") return null;
            if (item.status === "error") {
              return (
                <div
                  key={photo.id}
                  role="alert"
                  className="result-enter rounded-2xl border border-clay/40 bg-clay-soft p-5"
                >
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                    <img
                      src={photo.previewUrl}
                      alt={`Waste photo ${index + 1}`}
                      className="size-14 rounded-lg border border-border object-cover"
                    />
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-bold text-clay">
                        <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
                        {ERROR_TEXT[item.error].title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed">{ERROR_TEXT[item.error].body}</p>
                      {item.error !== "invalid_image" && (
                        <p className="mt-2 text-sm leading-relaxed">
                          You can try again, or choose a category yourself to see disposal guidance.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <PhotoResultCard
                key={photo.id}
                photo={photo}
                index={index}
                item={item}
                onManual={(category) => setManualCategory(photo.id, category)}
                onPickerOpen={(open) => setPickerOpen(photo.id, open)}
              />
            );
          })}

          {shownCategories.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
              {awards.length > 0 && (
                <div className="mb-5 space-y-1" data-testid="award-note">
                  {awards.map((note) => (
                    <p
                      key={note}
                      className="rounded-lg bg-marigold-soft px-3 py-2 text-sm font-medium text-marigold-foreground"
                    >
                      {note}
                    </p>
                  ))}
                </div>
              )}
              {shownCategories.map((category) => (
                <div
                  key={category}
                  className={cn(
                    "space-y-3",
                    shownCategories.length > 1 && "py-3 first:pt-0 last:pb-0",
                  )}
                >
                  {shownCategories.length > 1 && (
                    <p className="text-sm font-bold uppercase tracking-wide text-leaf">
                      {CATEGORY_LABELS[category]}
                    </p>
                  )}
                  <DisposalAdvice category={category} />
                  <MatchingOrganisations category={category} />
                </div>
              ))}
            </div>
          )}

          {shownCategories.length > 0 && <TopPicks categories={shownCategories} />}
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

function PhotoResultCard({
  photo,
  index,
  item,
  onManual,
  onPickerOpen,
}: {
  photo: PhotoItem;
  index: number;
  item: Extract<ItemState, { status: "result" }>;
  onManual: (category: SelectableCategory) => void;
  onPickerOpen: (open: boolean) => void;
}) {
  const { result, manual } = item;
  const progress = useProgress();
  const [disposeOpen, setDisposeOpen] = useState(false);
  const [method, setMethod] = useState("");
  const [outcome, setOutcome] = useState<DisposalOutcome | null>(null);
  const already = hasDisposal(progress ?? null, item.fingerprint);

  const heading =
    result.status === "ok"
      ? (result.itemName ?? "Identified item")
      : result.status === "unsure"
        ? "Which type of waste is this?"
        : "This doesn't look like waste";
  const shownCategory = manual ?? result.category;
  const effective = manual ?? (isSelectableCategory(result.category) ? result.category : null);
  const options = [
    ...(effective ? organisationsFor(effective).map((org) => org.name) : []),
    ...FALLBACK_DISPOSAL_METHODS,
  ];

  return (
    <article
      className="result-enter rounded-2xl border border-border bg-card p-5 sm:p-7"
      data-testid="result-card"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
        <img
          src={photo.previewUrl}
          alt={`Waste photo ${index + 1}`}
          className="size-20 rounded-xl border border-border object-cover sm:size-24"
        />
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

      {item.pickerOpen ? (
        <div className="mt-5">
          <CategoryPicker
            value={effective}
            onChange={onManual}
            label={
              manual ? "Choose the correct category" : "Choose a category to see disposal guidance"
            }
          />
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="motion-button mt-4"
          onClick={() => onPickerOpen(true)}
        >
          Wrong result? Change category
        </Button>
      )}

      <div
        className="mt-5 rounded-xl border border-border bg-leaf-soft p-4"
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
              Disposed of this item? Log it and earn +{DISPOSAL_POINTS} points — once per item, up
              to {MAX_DISPOSALS_PER_DAY} a day.
            </p>
            <Button
              type="button"
              className="motion-button mt-3"
              onClick={() => setDisposeOpen(true)}
            >
              <Recycle aria-hidden="true" />I disposed of this
            </Button>
            {outcome === "not_identified" && (
              <p className="mt-2 text-xs text-muted-foreground">
                Only items identified from a photo can earn disposal points.
              </p>
            )}
          </>
        )}

        <Dialog open={disposeOpen} onOpenChange={setDisposeOpen}>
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
                  htmlFor={`method-${photo.id}-${option}`}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 text-sm font-normal transition-colors hover:bg-secondary"
                >
                  <RadioGroupItem value={option} id={`method-${photo.id}-${option}`} />
                  {option}
                </Label>
              ))}
            </RadioGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDisposeOpen(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="motion-button"
                disabled={!method}
                onClick={() => {
                  setOutcome(logDisposal(item.fingerprint, method));
                  setDisposeOpen(false);
                }}
              >
                Log disposal (+{DISPOSAL_POINTS})
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </article>
  );
}

const FALLBACK_DISPOSAL_METHODS = [
  "Municipal / ward collection",
  "Local scrapper (kabadi)",
  "Reused at home",
  "Other",
];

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

function TopPicks({ categories }: { categories: SelectableCategory[] }) {
  const [location] = useLocation();
  const area = location.trim() ? resolveArea(location) : null;

  return (
    <section
      className="rounded-2xl border border-border bg-card p-5 sm:p-7"
      data-testid="top-picks"
    >
      <h3 className="text-xl font-bold">Top pick for you</h3>
      <p className="mt-2 text-sm font-semibold">
        Call ahead, and keep waste clean, dry and separated
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Ranked from our directory: accepts the waste type, serves your area, pickup where offered,
        then contact details.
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
      <ul className="mt-4 space-y-5">
        {categories.map((category) => {
          const pick = rankForCategory(category, area)[0];
          return (
            <li key={category}>
              <p className="text-sm font-bold uppercase tracking-wide text-leaf">
                {CATEGORY_LABELS[category]}
              </p>
              {!pick ? (
                <p className="mt-2 text-sm text-muted-foreground">No listing for your area yet</p>
              ) : (
                <div
                  className="mt-2 rounded-xl border border-border bg-surface p-4"
                  data-testid="top-pick-first"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">{pick.org.name}</p>
                    <div className="flex flex-wrap gap-2">
                      {pick.org.contact && (
                        <Button asChild size="sm" variant="outline" className="motion-button">
                          <a href={`tel:${pick.org.contact.replace(/[^\d+]/g, "")}`}>
                            <Phone aria-hidden="true" />
                            Call
                          </a>
                        </Button>
                      )}
                      <Button asChild size="sm" variant="outline" className="motion-button">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${pick.org.name}, ${pick.org.location}`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Navigation aria-hidden="true" />
                          Directions
                        </a>
                      </Button>
                      {pick.org.website && (
                        <Button asChild size="sm" variant="outline" className="motion-button">
                          <a href={pick.org.website} target="_blank" rel="noopener noreferrer">
                            <Globe aria-hidden="true" />
                            Website
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {pick.reasons.map((reason) => (
                      <li key={reason} className="flex items-center gap-1.5">
                        <CheckCircle2 className="size-3.5 shrink-0 text-leaf" aria-hidden="true" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { title: "Upload a photo", body: "Pick or drag in up to 5 clear photos, one waste item each." },
    {
      title: "Press Identify",
      body: "AI names each item and its waste category, or says it isn't sure.",
    },
    {
      title: "Follow the guidance",
      body: "See how to prepare and dispose of each type, and who may collect it.",
    },
  ];
  return (
    <ol className="reveal-stagger space-y-3">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="reveal flex gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-marigold font-display text-lg font-bold text-marigold-foreground">
            {index + 1}
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold">{step.title}</h2>
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
