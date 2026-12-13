import { Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, ShieldAlert, TriangleAlert } from "lucide-react";
import { CATEGORY_LABELS, type SelectableCategory } from "@/data/categories";
import { DISPOSAL_RULES, type Tri } from "@/data/disposal-rules";
import { NO_LISTING_TEXT, organisationsFor } from "@/data/organisations";
import { cn } from "@/lib/utils";
import { OrgCard } from "@/components/directory/org-card";

const TRI_LABEL: Record<Tri, string> = { yes: "Yes", no: "No", depends: "Depends" };
const TRI_STYLE: Record<Tri, string> = {
  yes: "bg-leaf-soft text-leaf",
  no: "bg-muted text-muted-foreground",
  depends: "bg-marigold-soft text-marigold-foreground",
};

function Fact({ label, value }: { label: string; value: Tri }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-sm font-semibold",
          TRI_STYLE[value],
        )}
      >
        {TRI_LABEL[value]}
      </dd>
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h3 className="text-base font-bold">{title}</h3>
      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DisposalAdvice({ category }: { category: SelectableCategory }) {
  const rule = DISPOSAL_RULES[category];
  const orgs = organisationsFor(category);

  return (
    <div className="space-y-6" data-testid="disposal-advice">
      <div>
        <h2 className="text-2xl font-bold">Disposal guidance: {CATEGORY_LABELS[category]}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          General guidance from FohorToMe's disposal rules, not written by AI.
        </p>
      </div>

      {rule.warning && (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-clay/40 bg-clay-soft p-4 text-sm leading-relaxed"
        >
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-clay" aria-hidden="true" />
          <p>
            <span className="font-bold text-clay">Handle with care. </span>
            {rule.warning}
          </p>
        </div>
      )}

      <div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Fact label="Biodegradable" value={rule.biodegradable} />
          <Fact label="Recyclable" value={rule.recyclable} />
          <Fact label="Reusable" value={rule.reusable} />
          <Fact label="Compostable" value={rule.compostable} />
        </dl>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{rule.nuance}</p>
      </div>

      <List title="How to prepare it" items={rule.prepare} />
      <List title="How to dispose of it responsibly" items={rule.dispose} />

      {rule.composting && (
        <section className="rounded-xl border border-border bg-leaf-soft p-4">
          <h3 className="text-base font-bold">Composting at home</h3>
          <p className="mt-2 text-sm font-semibold">Ways to compost</p>
          <ul className="mt-1.5 space-y-1.5 text-sm leading-relaxed">
            {rule.composting.options.map((item) => (
              <li key={item} className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-semibold">How to do it well</p>
          <ul className="mt-1.5 space-y-1.5 text-sm leading-relaxed">
            {rule.composting.how.map((item) => (
              <li key={item} className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex gap-2 text-sm leading-relaxed">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden="true" />
            <span>{rule.composting.keepOut}</span>
          </p>
          <a
            href={rule.composting.learnMoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4"
          >
            Learn more
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </section>
      )}

      <section className="rounded-xl border border-border bg-muted p-4">
        <h3 className="flex items-center gap-2 text-base font-bold">
          <ShieldAlert className="size-4 text-clay" aria-hidden="true" />
          Safety precautions
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
          {rule.safety.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-clay" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="text-base font-bold">What can I do?</h3>
        <ol className="mt-3 grid gap-2 sm:grid-cols-3">
          {rule.actions.map((action, index) => (
            <li key={action} className="rounded-lg bg-leaf-soft p-3 text-sm leading-relaxed">
              <span className="font-display text-lg font-bold text-leaf">{index + 1}</span>
              <p className="mt-1">{action}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold">Organisations for {CATEGORY_LABELS[category]}</h3>
          <Link
            to="/directory"
            search={{ category }}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary"
          >
            Open directory <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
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
    </div>
  );
}
