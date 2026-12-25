import { createServerFn } from "@tanstack/react-start";

export interface LiveNewsItem {
  title: string;
  publisher: string;
  date: string | null;
  link: string;
  description: string;
}

export interface LiveNewsResult {
  nepal: LiveNewsItem[];
  world: LiveNewsItem[];
  homeNews: LiveNewsItem[];
  lastUpdated: string;
  failedFeeds: string[];
}

interface FeedConfig {
  name: string;
  section: "nepal" | "world";
  url: string;
  publisher: string;
  homeFeatured?: boolean;
}

const FEEDS: FeedConfig[] = [
  {
    name: "OnlineKhabar",
    section: "nepal",
    url: "https://english.onlinekhabar.com/feed/",
    publisher: "OnlineKhabar",
  },
  {
    name: "Nepal News",
    section: "nepal",
    url: "https://english.nepalnews.com/feed/",
    publisher: "Nepal News",
  },
  {
    name: "Khabarhub",
    section: "nepal",
    url: "https://english.khabarhub.com/feed/",
    publisher: "Khabarhub",
  },
  {
    name: "Google News Nepal",
    section: "nepal",
    url: "https://news.google.com/rss/search?q=Nepal+waste+OR+recycling+OR+plastic+OR+flood+OR+climate+when:30d&hl=en-NP&gl=NP&ceid=NP:en",
    publisher: "Google News",
  },
  {
    name: "Google News World",
    section: "world",
    url: "https://news.google.com/rss/search?q=plastic+waste+OR+recycling+OR+e-waste+OR+climate+when:30d&hl=en&gl=US&ceid=US:en",
    publisher: "Google News",
  },
  {
    name: "UNEP",
    section: "world",
    url: "https://www.unep.org/rss.xml",
    publisher: "UNEP",
    homeFeatured: true,
  },
  {
    name: "UN News: Climate Change",
    section: "world",
    url: "https://news.un.org/feed/subscribe/en/news/topic/climate-change/feed/rss.xml",
    publisher: "UN News",
    homeFeatured: true,
  },
  {
    name: "EEA News",
    section: "world",
    url: "https://www.eea.europa.eu/en/newsroom/rss-feeds/news.rss",
    publisher: "European Environment Agency",
  },
  {
    name: "EEA Press Releases",
    section: "world",
    url: "https://www.eea.europa.eu/en/newsroom/rss-feeds/eeas-press-releases-rss",
    publisher: "European Environment Agency",
  },
];

const CACHE_DURATION_MS = 60 * 60 * 1000;
const FEED_TIMEOUT_MS = 10 * 1000;
const NEWS_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const RELEVANT_TOPIC =
  /\b(?:waste|recycl(?:e|ing|able)|plastic|climate|flood|pollution|compost|landfill|energy|water)\b/i;

let cachedNews: { storedAt: number; result: LiveNewsResult } | null = null;
let pendingNews: Promise<LiveNewsResult> | null = null;

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, value: string) => decodeCodePoint(Number.parseInt(value, 16)))
    .replace(/&#(\d+);/g, (_, value: string) => decodeCodePoint(Number.parseInt(value, 10)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, entity: string) => {
      const entities: Record<string, string> = {
        amp: "&",
        lt: "<",
        gt: ">",
        quot: '"',
        apos: "'",
      };
      return entities[entity] ?? "";
    });
}

function decodeCodePoint(value: number): string {
  return value <= 0x10ffff && !(value >= 0xd800 && value <= 0xdfff)
    ? String.fromCodePoint(value)
    : "";
}

function textContent(value: string | undefined): string {
  return value
    ? decodeXml(value)
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}

function elementText(xml: string, names: string[]): string {
  for (const name of names) {
    const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}\\s*>`, "i"));
    const text = textContent(match?.[1]);
    if (text) return text;
  }
  return "";
}

function elementLink(xml: string): string {
  const rssLink = xml.match(/<link(?:\s[^>]*)?>([\s\S]*?)<\/link\s*>/i);
  const rssValue = textContent(rssLink?.[1]);
  if (rssValue) return rssValue;

  const links = [...xml.matchAll(/<link\b([^>]*?)\/?>/gi)].map((match) => {
    const attributes = new Map<string, string>();
    for (const attribute of match[1]?.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g) ?? []) {
      attributes.set(attribute[1]?.toLowerCase() ?? "", textContent(attribute[2]));
    }
    return {
      href: attributes.get("href") ?? "",
      rel: attributes.get("rel") ?? "",
    };
  });
  return (
    links.find((link) => link.rel === "alternate" && link.href)?.href ??
    links.find((link) => link.href)?.href ??
    ""
  );
}

function trimDescription(value: string): string {
  if (value.length <= 200) return value;
  return `${value.slice(0, 197).trimEnd()}...`;
}

/** Parses RSS and Atom entries, retaining only recent-news topics requested by the page. */
export function parseFeedXml(
  xml: string,
  defaultPublisher: string,
  baseUrl: string,
): LiveNewsItem[] {
  if (!/<(?:rss|feed|rdf:RDF|channel)\b/i.test(xml)) {
    throw new Error("Response is not an RSS or Atom feed");
  }

  const entries = xml.match(/<item\b[\s\S]*?<\/item\s*>|<entry\b[\s\S]*?<\/entry\s*>/gi) ?? [];
  const items: LiveNewsItem[] = [];
  for (const entry of entries) {
    const title = elementText(entry, ["title"]);
    const description = trimDescription(
      elementText(entry, ["description", "summary", "content:encoded", "content"]),
    );
    const rawLink = elementLink(entry);
    if (!title || !rawLink || !RELEVANT_TOPIC.test(`${title} ${description}`)) continue;

    let link: URL;
    try {
      link = new URL(rawLink, baseUrl);
    } catch {
      continue;
    }
    if (link.protocol !== "http:" && link.protocol !== "https:") continue;
    link.hash = "";

    const rawDate = elementText(entry, ["pubDate", "published", "updated", "dc:date"]);
    const parsedDate = rawDate ? new Date(rawDate) : null;
    const date =
      parsedDate && Number.isFinite(parsedDate.getTime()) ? parsedDate.toISOString() : null;

    items.push({
      title,
      publisher: elementText(entry, ["source"]) || defaultPublisher,
      date,
      link: link.toString(),
      description,
    });
  }
  return items;
}

async function fetchFeed(feed: FeedConfig): Promise<LiveNewsItem[]> {
  const response = await fetch(feed.url, {
    headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parseFeedXml(await response.text(), feed.publisher, feed.url);
}

function newestFirst(items: LiveNewsItem[]): LiveNewsItem[] {
  return items.sort((a, b) => {
    if (!a.date) return b.date ? 1 : 0;
    if (!b.date) return -1;
    return Date.parse(b.date) - Date.parse(a.date);
  });
}

function newestUnique(items: LiveNewsItem[]): LiveNewsItem[] {
  const seenLinks = new Set<string>();
  return newestFirst([...items]).filter((item) => {
    if (seenLinks.has(item.link)) return false;
    seenLinks.add(item.link);
    return true;
  });
}

export function selectLatestHomeNews(items: LiveNewsItem[]): LiveNewsItem[] {
  return newestUnique(items).slice(0, 3);
}

export function filterRecentNews(items: LiveNewsItem[], now = new Date()): LiveNewsItem[] {
  const currentTime = now.getTime();
  const earliestTime = currentTime - NEWS_MAX_AGE_MS;
  return items.filter((item) => {
    if (!item.date) return false;
    const publishedAt = Date.parse(item.date);
    return (
      Number.isFinite(publishedAt) && publishedAt >= earliestTime && publishedAt <= currentTime
    );
  });
}

export function groupLiveNewsItems(
  items: Array<LiveNewsItem & { section: "nepal" | "world" }>,
): Pick<LiveNewsResult, "nepal" | "world"> {
  const uniqueItems = newestUnique(items);
  const inSection = (section: "nepal" | "world") =>
    newestFirst(
      uniqueItems
        .filter((item) => item.section === section)
        .map(({ section: _section, ...item }) => item),
    ).slice(0, 8);

  return { nepal: inSection("nepal"), world: inSection("world") };
}

async function loadLiveNews(): Promise<LiveNewsResult> {
  const outcomes = await Promise.all(
    FEEDS.map(async (feed) => {
      try {
        return { feed, items: await fetchFeed(feed), failed: false };
      } catch (error) {
        console.warn(`Live news feed unavailable (${feed.name}):`, error);
        return { feed, items: [] as LiveNewsItem[], failed: true };
      }
    }),
  );

  const recentOutcomes = outcomes.map(({ feed, items, failed }) => ({
    feed,
    items: filterRecentNews(items),
    failed,
  }));
  const allItems = recentOutcomes.flatMap(({ feed, items }) =>
    items.map((item) => ({ ...item, section: feed.section })),
  );
  const groupedItems = groupLiveNewsItems(allItems);
  const homeNews = selectLatestHomeNews(
    recentOutcomes.filter(({ feed }) => feed.homeFeatured).flatMap(({ items }) => items),
  );

  return {
    ...groupedItems,
    homeNews,
    lastUpdated: new Date().toISOString(),
    failedFeeds: recentOutcomes
      .filter((outcome) => outcome.failed)
      .map((outcome) => outcome.feed.name),
  };
}

export const getLiveNews = createServerFn({ method: "GET" }).handler(async () => {
  const now = Date.now();
  if (cachedNews && now >= cachedNews.storedAt && now - cachedNews.storedAt < CACHE_DURATION_MS) {
    return cachedNews.result;
  }
  if (pendingNews) return pendingNews;
  pendingNews = loadLiveNews()
    .then((result) => {
      cachedNews = { storedAt: Date.now(), result };
      return result;
    })
    .finally(() => {
      pendingNews = null;
    });
  return pendingNews;
});
