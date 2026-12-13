import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { OrgCard } from "@/components/directory/org-card";
import { CATEGORY_ICONS } from "@/components/waste/category-meta";
import { CATEGORY_LABELS, SELECTABLE_CATEGORIES, isSelectableCategory } from "@/data/categories";
import { NO_LISTING_TEXT, ORGANISATIONS } from "@/data/organisations";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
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
  const category = isSelectableCategory(search.category) ? search.category : null;
  const results = ORGANISATIONS.filter((org) => {
    if (category) {
      // Nepal Recycle Bank (no confirmed materials) only appears under "All".
      if (!org.accepts.includes(category)) return false;
    }
    return true;
  });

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
        <div>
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
        </p>
        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="font-display text-xl font-bold">{NO_LISTING_TEXT}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {category
                ? `No checked listing is currently available for ${CATEGORY_LABELS[category]}.`
                : "No listing is currently available."}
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
