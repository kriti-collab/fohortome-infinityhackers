import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Search } from "lucide-react";
import { z } from "zod";
import { OrgCard } from "@/components/directory/org-card";
import { CATEGORY_ICONS } from "@/components/waste/category-meta";
import { Input } from "@/components/ui/input";
import { useLocation, sortByArea } from "@/hooks/use-area";
import { CATEGORY_LABELS, SELECTABLE_CATEGORIES, isSelectableCategory } from "@/data/categories";
import { NO_LISTING_TEXT, ORGANISATIONS, resolveArea, type Area } from "@/data/organisations";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
});

export const Route = createFileRoute("/directory")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Recycling and collection directory — FohorToMe" },
      {
        name: "description",
        content:
          "Search recycling and collection organisations in Nepal by waste type and your location.",
      },
      { property: "og:title", content: "Recycling and collection directory — FohorToMe" },
      {
        property: "og:description",
        content:
          "Find who accepts organic, paper, plastic, glass, metal, e-waste, textile and hazardous waste.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Directory,
});

function Directory() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = search.q ?? "";
  const category = isSelectableCategory(search.category) ? search.category : null;
  const [location, setLocation] = useLocation();
  const area: Area | null = location.trim() ? resolveArea(location) : null;

  const needle = query.trim().toLowerCase();
  const results = sortByArea(
    ORGANISATIONS.filter((org) => {
      if (category) {
        // Nepal Recycle Bank (no confirmed materials) only appears under "All".
        if (!org.accepts.includes(category)) return false;
      }
      if (!needle) return true;
      const haystack = [
        org.name,
        org.location,
        org.serves ?? "",
        org.note,
        org.contact ?? "",
        ...org.accepts.map((c) => CATEGORY_LABELS[c]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    }),
    area,
  );

  const setCategory = (next: string | null) =>
    navigate({
      to: ".",
      search: (prev) => ({ ...prev, category: next ?? undefined }),
      replace: true,
    });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Directory</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Recycling and collection organisations, by the waste they accept. Listings are added only
        from details someone has provided.
      </p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <label htmlFor="directory-search" className="text-sm font-semibold">
          Search by name, place or material
        </label>
        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="directory-search"
            type="search"
            value={query}
            placeholder="e.g. Bhaktapur"
            className="h-11 pl-9"
            onChange={(event) =>
              navigate({
                to: ".",
                search: (prev) => ({ ...prev, q: event.target.value || undefined }),
                replace: true,
              })
            }
          />
        </div>

        <div className="mt-5">
          <label htmlFor="location-input" className="text-sm font-semibold">
            <MapPin className="mr-1 inline size-4 text-muted-foreground" aria-hidden="true" />
            Your location
          </label>
          <Input
            id="location-input"
            type="text"
            value={location}
            placeholder="e.g. Banasthali, Kupondole, Bhaktapur"
            className="mt-2 h-11"
            onChange={(event) => setLocation(event.target.value)}
          />
          <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
            {location.trim() === ""
              ? "Optional. Organisations near you are shown first. Your location is remembered on this device."
              : area
                ? `Near ${area} first. Your location is remembered on this device.`
                : "We don't recognise that area yet — showing all listings. Try a neighbourhood such as Banasthali, Kupondole or Sanothimi."}
          </p>
        </div>

        <div className="mt-5">
          <p className="text-sm font-semibold" id="filter-label">
            Filter by waste type
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="filter-label">
            <FilterChip active={category === null} onClick={() => setCategory(null)}>
              All
            </FilterChip>
            {SELECTABLE_CATEGORIES.map((item) => {
              const Icon = CATEGORY_ICONS[item];
              return (
                <FilterChip
                  key={item}
                  active={category === item}
                  onClick={() => setCategory(category === item ? null : item)}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {CATEGORY_LABELS[item]}
                </FilterChip>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4" aria-live="polite">
        <p className="text-sm text-muted-foreground">
          {results.length} {results.length === 1 ? "listing" : "listings"}
          {category ? ` for ${CATEGORY_LABELS[category]}` : ""}
          {area ? `, near ${area} first` : ""}
        </p>
        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="font-display text-xl font-bold">{NO_LISTING_TEXT}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {category && !needle
                ? `No checked listing is currently available for ${CATEGORY_LABELS[category]}.`
                : "No listing matches your search. Try another word or clear the filter."}
            </p>
          </div>
        ) : (
          results.map((org) => <OrgCard key={org.id} org={org} />)
        )}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}
