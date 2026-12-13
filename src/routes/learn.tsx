import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { FactRotator } from "@/components/learn/fact-rotator";
import { CLIMATE_FACTS, PRACTICAL_ACTIONS, SIMPLE_TERMS } from "@/data/climate-facts";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Climate Corner — Learn with FohorToMe" },
      {
        name: "description",
        content:
          "Short, sourced facts about waste and recycling, plain explanations of common terms, and practical actions you can take.",
      },
      { property: "og:title", content: "Climate Corner — Learn with FohorToMe" },
      {
        property: "og:description",
        content: "Did you know? Sourced waste and recycling facts, simple explanations and practical actions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Learn,
});

function Learn() {
  const global = CLIMATE_FACTS.filter((fact) => fact.scope === "global");
  const nepal = CLIMATE_FACTS.filter((fact) => fact.scope === "nepal");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Climate Corner</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Short facts with their sources, plain explanations, and small actions that fit into an
        ordinary day.
      </p>

      <div className="mt-8">
        <FactRotator facts={CLIMATE_FACTS} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">Around the world</h2>
          <ul className="mt-4 space-y-3">
            {global.map((fact) => (
              <li key={fact.id} className="rounded-xl border border-border bg-card p-5">
                <p className="font-semibold leading-snug">{fact.text}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {fact.explanation}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">Source: {fact.source}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold">In Nepal</h2>
            {nepal.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-border p-5 text-sm leading-relaxed text-muted-foreground">
                No Nepal-focused fact has been checked and added yet. We only publish facts with a
                source we can name.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {nepal.map((fact) => (
                  <li key={fact.id} className="rounded-xl border border-border bg-card p-5">
                    <p className="font-semibold leading-snug">{fact.text}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {fact.explanation}
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">Source: {fact.source}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-2xl font-bold">Words made simple</h2>
            <dl className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              {SIMPLE_TERMS.map((item) => (
                <div key={item.term} className="p-4">
                  <dt className="font-semibold">{item.term}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {item.meaning}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section className="mt-10 rounded-2xl bg-leaf-soft p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Practical actions</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {PRACTICAL_ACTIONS.map((action) => (
            <li key={action} className="flex gap-3 text-sm leading-relaxed">
              <Check className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden="true" />
              {action}
            </li>
          ))}
        </ul>
        <Link
          to="/challenges"
          className="mt-6 inline-flex items-center gap-1.5 font-semibold text-primary"
        >
          Turn these into a daily challenge <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
