import { CATEGORY_LABELS, SELECTABLE_CATEGORIES, type SelectableCategory } from "@/data/categories";
import { cn } from "@/lib/utils";
import { CATEGORY_ICONS } from "./category-meta";

export function CategoryPicker({
  value,
  onChange,
  label,
}: {
  value: SelectableCategory | null;
  onChange: (category: SelectableCategory) => void;
  label: string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SELECTABLE_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const selected = value === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(category)}
              className={cn(
                "flex min-w-0 items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-primary/50 hover:bg-secondary",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{CATEGORY_LABELS[category]}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
