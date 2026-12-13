import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { FactRotator } from "@/components/learn/fact-rotator";
import { CLIMATE_FACTS, PRACTICAL_ACTIONS, SIMPLE_TERMS } from "@/data/climate-facts";

const ARTICLES: {
  title: string;
  outlet: string;
  date: string;
  url: string;
  whyItMatters: string;
}[] = [
  {
    title: "Government plans mandatory waste segregation at source",
    outlet: "OnlineKhabar",
    date: "24 Sep 2026",
    url: "https://english.onlinekhabar.com/govt-plan-waste-segregation-source.html",
    whyItMatters: "Plans to require waste separation; sorting at home could become a rule.",
  },
  {
    title: "KMC starts source segregation of waste to reduce volume sent to Bancharedanda",
    outlet: "Nepal News",
    date: "3 Jul 2026",
    url: "https://english.nepalnews.com/s/capital/kmc-starts-source-segregation-of-waste-to-reduce-volume-sent-to-bancharedanda/",
    whyItMatters: "Separation started in 10 wards; less waste may go to landfill.",
  },
  {
    title: "KMC to manage solid waste through seven-cluster system",
    outlet: "Khabarhub",
    date: "14 Jun 2026",
    url: "https://english.khabarhub.com/2026/14/553832/",
    whyItMatters: "A seven-cluster plan; aims to increase recycling and reuse.",
  },
];

const EXPLORE_MORE: { label: string; url: string }[] = [
  { label: "Clean Up Nepal", url: "https://www.cleanupnepal.org.np" },
  { label: "Solid Waste Management Association of Nepal", url: "https://swman.org.np" },
  {
    label: "Climate Nepal — organisations",
    url: "https://www.climatenepal.org.np/organizations",
  },
  { label: "Nepal Climate Hub — organisations", url: "https://nepalclimatehub.org/organizations/" },
];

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
        content:
          "Did you know? Sourced waste and recycling facts, simple explanations and practical actions.",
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
                {fact.explanation && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {fact.explanation}
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Source:{" "}
                  <a
                    href={fact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    {fact.source}
                    <ExternalLink className="ml-1 inline size-3" aria-hidden="true" />
                  </a>
                </p>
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
                    {fact.explanation && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {fact.explanation}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-muted-foreground">
                      Source:{" "}
                      <a
                        href={fact.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary underline underline-offset-4"
                      >
                        {fact.source}
                        <ExternalLink className="ml-1 inline size-3" aria-hidden="true" />
                      </a>
                    </p>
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

      <section className="mt-10">
        <h2 className="text-2xl font-bold">News and articles</h2>
        <ul className="mt-4 space-y-3">
          {ARTICLES.map((article) => (
            <li key={article.url} className="rounded-xl border border-border bg-card p-5">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold leading-snug text-primary underline underline-offset-4"
              >
                {article.title}
                <ExternalLink className="ml-1 inline size-3.5" aria-hidden="true" />
              </a>
              <p className="mt-1 text-xs text-muted-foreground">
                {article.outlet} · {article.date}
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                <span className="font-semibold">Why it matters: </span>
                {article.whyItMatters}
              </p>
            </li>
          ))}
        </ul>
      </section>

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

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Explore more</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Other organisations working on waste and climate in Nepal.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {EXPLORE_MORE.map((item) => (
            <li key={item.url} className="rounded-xl border border-border bg-card p-4">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4"
              >
                {item.label}
                <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
