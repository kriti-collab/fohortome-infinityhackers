import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/reveal";
import {
  CLIMATE_FACTS,
  PRACTICAL_ACTIONS,
  SIMPLE_TERMS,
  pickFactsForSession,
  type ClimateFact,
} from "@/data/climate-facts";
import {
  getLiveNews,
  type LiveNewsItem,
  type LiveNewsResult,
} from "@/lib/news/live-news.functions";

interface Article {
  title: string;
  outlet: string;
  date?: string;
  url: string;
  summary?: string;
  whyItMatters?: string;
}

const SAVED_NEPAL_ARTICLES: Article[] = [
  {
    title: "Government plans mandatory waste segregation at source",
    outlet: "OnlineKhabar",
    date: "24 Sep 2026",
    url: "https://english.onlinekhabar.com/govt-plan-waste-segregation-source.html",
    summary: "The government plans to require households to separate waste at the source.",
    whyItMatters: "Sorting at home could become a rule, not just a good habit.",
  },
  {
    title: "KMC starts source segregation of waste to reduce volume sent to Bancharedanda",
    outlet: "Nepal News",
    date: "3 Jul 2026",
    url: "https://english.nepalnews.com/s/capital/kmc-starts-source-segregation-of-waste-to-reduce-volume-sent-to-bancharedanda/",
    summary: "Kathmandu started separating waste at the source in 10 wards.",
    whyItMatters: "Less waste may go to the landfill when separation works.",
  },
  {
    title: "KMC to manage solid waste through seven-cluster system",
    outlet: "Khabarhub",
    date: "14 Jun 2026",
    url: "https://english.khabarhub.com/2026/14/553832/",
    summary: "Kathmandu plans to manage solid waste through a seven-cluster system.",
    whyItMatters: "The plan aims to increase recycling and reuse across wards.",
  },
  {
    title: "Kathmandu urges public not to burn plastic",
    outlet: "Pardafas",
    date: "5 Nov 2026",
    url: "https://english.pardafas.com/kathmandu-metropolitan-city-urges-public-not-to-burn-plastic-waste-to-mitigate-air-pollution-risks/",
    summary:
      "Kathmandu Metropolitan City urged the public not to burn plastic waste as winter air pollution rises.",
    whyItMatters: "Burning plastic harms the air and health; hand plastic to a collector instead.",
  },
  {
    title: "Kathmandu's Struggle to Fix Its Waste Disposal System",
    outlet: "Nepal Connect",
    url: "https://nepalconnect.world/article/kathmandu-s-struggle-to-fix-its-waste-disposal-system",
  },
  {
    title: "Kathmandu's Mounting Waste Challenge, opinion",
    outlet: "The Rising Nepal",
    url: "https://risingnepaldaily.com/news/87302",
    summary:
      "An expert argues that source segregation and processing would extend the Bancharedanda landfill's life by decades.",
    whyItMatters: "Sorting at home is what makes the city's waste system workable.",
  },
  {
    title: "Landfill road obstruction halts garbage collection",
    outlet: "Nepal News",
    date: "25 Sep 2026",
    url: "https://english.nepalnews.com/s/capital/kathmandu-metropolitan-city-urges-residents-not-to-bring-out-garbage-due-to-landfill-road-obstruction/",
    summary:
      "After heavy rain blocked the landfill road, KMC asked residents to hold waste at home and keep separating organic from inorganic.",
    whyItMatters:
      "Collection can pause without warning; storing and sorting waste keeps it manageable.",
  },
];

const SAVED_WORLD_ARTICLES: Article[] = [
  {
    title: "EU bans plastic waste exports to non-OECD countries",
    outlet: "European Commission",
    date: "20 Nov 2026",
    url: "https://environment.ec.europa.eu/news/eu-bans-plastic-waste-exports-non-oecd-countries-2026-11-20_en",
    summary:
      "From 21 November 2026 the EU bans plastic waste exports to non-OECD countries, at first until May 2029.",
    whyItMatters: "Waste should be managed where it is produced, not shipped to poorer countries.",
  },
  {
    title: "Europe's plastic export ban and Türkiye",
    outlet: "Nature World News",
    date: "23 Nov 2026",
    url: "https://www.natureworldnews.com/articles/73995/20261123/europe-stops-shipping-plastic-waste-poorer-nations-not-turkiye.htm",
  },
  {
    title: "Plastic recycling and sorting trends",
    outlet: "Polyestertime",
    date: "Dec 2026",
    url: "https://www.polyestertime.com/plastic-recycling-sorting-europe-us-asia/",
  },
  {
    title: "E-waste rising five times faster than recycling",
    outlet: "UNITAR",
    date: "Mar 2024",
    url: "https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling",
  },
];

const EXPLORE_MORE: { label: string; url: string }[] = [
  { label: "Clean Up Nepal", url: "https://www.cleanupnepal.org.np" },
  { label: "Solid Waste Management Association of Nepal", url: "https://swman.org.np" },
  { label: "Climate Nepal — organisations", url: "https://www.climatenepal.org.np/organizations" },
  { label: "Nepal Climate Hub — organisations", url: "https://nepalclimatehub.org/organizations/" },
];

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Climate Corner — Learn with FohorToMe" },
      {
        name: "description",
        content:
          "Sourced facts about waste and recycling, Nepali and world news, plain explanations of common terms, and practical actions you can take.",
      },
      { property: "og:title", content: "Climate Corner — Learn with FohorToMe" },
      {
        property: "og:description",
        content:
          "Sourced waste and recycling facts, news, simple explanations and practical actions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Learn,
});

function ArticleCard({
  article,
  showWhyItMatters = false,
}: {
  article: Article;
  showWhyItMatters?: boolean;
}) {
  return (
    <Reveal as="li" className="rounded-xl border border-border bg-card p-5">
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
        {article.outlet}
        {article.date ? ` · ${article.date}` : ""}
      </p>
      {article.summary && <p className="mt-2 text-sm leading-relaxed">{article.summary}</p>}
      {showWhyItMatters && article.whyItMatters && (
        <p className="mt-2 text-sm leading-relaxed">
          <span className="font-semibold">Why it matters: </span>
          {article.whyItMatters}
        </p>
      )}
    </Reveal>
  );
}

function asArticle(item: LiveNewsItem): Article {
  return {
    title: item.title,
    outlet: item.publisher,
    date: item.date ? formatNewsDate(item.date) : "Date unavailable",
    url: item.link,
    summary: item.description,
  };
}

function formatNewsDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function Learn() {
  const requestLiveNews = useServerFn(getLiveNews);
  const [facts, setFacts] = useState<ClimateFact[] | null>(null);
  const [liveNews, setLiveNews] = useState<LiveNewsResult | null>(null);
  const [newsLoadFailed, setNewsLoadFailed] = useState(false);

  // Facts are picked after mount so the remembered position from localStorage applies.
  useEffect(() => {
    setFacts(pickFactsForSession());
  }, []);

  useEffect(() => {
    let active = true;
    requestLiveNews()
      .then((result) => {
        if (active) setLiveNews(result);
      })
      .catch((error: unknown) => {
        console.error("Live news request failed", error);
        if (active) setNewsLoadFailed(true);
      });
    return () => {
      active = false;
    };
  }, [requestLiveNews]);

  const liveNewsUnavailable = newsLoadFailed || liveNews?.available === false;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Climate Corner</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Sourced facts, news from Nepal and around the world, plain explanations, and small actions
        that fit into an ordinary day.
      </p>

      <section className="mt-8" aria-label="Did you know? facts">
        <h2 className="text-2xl font-bold">Did you know?</h2>
        {facts === null ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {facts.map((fact) => (
              <li key={fact.id} className="rounded-xl border border-border bg-card p-5">
                <p className="font-semibold leading-snug">{fact.text}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Source:{" "}
                  <a
                    href={fact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    {fact.source}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          Showing 3 of {CLIMATE_FACTS.length} facts. Three new ones appear next time you visit.
        </p>
      </section>

      <div className="mt-5 min-h-6 text-sm text-muted-foreground" aria-live="polite">
        {liveNews?.lastUpdated && <p>Last updated: {formatUpdatedAt(liveNews.lastUpdated)}</p>}
        {liveNewsUnavailable ? (
          <p className="mt-2 rounded-lg bg-marigold-soft px-3 py-2 text-marigold-foreground">
            Live news is unavailable right now. Showing the saved articles below.
          </p>
        ) : !liveNews ? (
          <p>Loading live news…</p>
        ) : null}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">In Nepal</h2>
          <ul className="mt-4 space-y-3">
            {liveNews?.nepal.length ? (
              liveNews.nepal.map((item) => (
                <ArticleCard key={item.link} article={asArticle(item)} />
              ))
            ) : (
              <li className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                {liveNewsUnavailable
                  ? "Live news is unavailable."
                  : liveNews
                    ? "No recent headlines matched the topic filter."
                    : "Loading live headlines…"}
              </li>
            )}
          </ul>
        </section>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold">Around the world</h2>
            <ul className="mt-4 space-y-3">
              {liveNews?.world.length ? (
                liveNews.world.map((item) => (
                  <ArticleCard key={item.link} article={asArticle(item)} />
                ))
              ) : (
                <li className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  {liveNewsUnavailable
                    ? "Live news is unavailable."
                    : liveNews
                      ? "No recent headlines matched the topic filter."
                      : "Loading live headlines…"}
                </li>
              )}
            </ul>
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

      {liveNewsUnavailable && (
        <section className="mt-10" aria-labelledby="saved-articles-title">
          <h2 id="saved-articles-title" className="text-2xl font-bold">
            Saved articles
          </h2>
          <div className="mt-5 grid gap-8 lg:grid-cols-2">
            <section>
              <h3 className="text-lg font-bold">In Nepal</h3>
              <ul className="mt-3 space-y-3">
                {SAVED_NEPAL_ARTICLES.map((article) => (
                  <ArticleCard key={article.url} article={article} showWhyItMatters />
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-lg font-bold">Around the world</h3>
              <ul className="mt-3 space-y-3">
                {SAVED_WORLD_ARTICLES.map((article) => (
                  <ArticleCard key={article.url} article={article} showWhyItMatters />
                ))}
              </ul>
            </section>
          </div>
        </section>
      )}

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
