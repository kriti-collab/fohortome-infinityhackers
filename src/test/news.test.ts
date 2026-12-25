import { describe, expect, it } from "vitest";
import { CLIMATE_FACTS, pickFactForDate } from "@/data/climate-facts";
import {
  filterRecentNews,
  groupLiveNewsItems,
  parseFeedXml,
  selectLatestHomeNews,
  type LiveNewsItem,
} from "@/lib/news/live-news.functions";

describe("Earth Fact of the Day", () => {
  it("keeps the same fact on the same date and changes by the next date", () => {
    const date = new Date(2026, 0, 1, 10);
    expect(pickFactForDate(date)).toEqual(pickFactForDate(new Date(2026, 0, 1, 22)));
    expect(pickFactForDate(date)).not.toEqual(pickFactForDate(new Date(2026, 0, 2)));
    expect(pickFactForDate(date)).toBeTruthy();
    expect(CLIMATE_FACTS).toHaveLength(12);
  });
});

describe("live news feed parsing", () => {
  it("parses RSS descriptions, dates and publisher while dropping unrelated items", () => {
    const feed = `<?xml version="1.0"?><rss><channel>
      <item>
        <title>Community recycling program expands</title>
        <link>https://example.com/story?x=1&amp;y=2</link>
        <pubDate>Mon, 21 Dec 2026 12:00:00 GMT</pubDate>
        <description><![CDATA[<p>Local plastic recycling news.</p>]]></description>
        <source>Example News</source>
      </item>
      <item>
        <title>Sports results today</title>
        <link>https://example.com/sports</link>
        <description>League results.</description>
      </item>
    </channel></rss>`;

    expect(parseFeedXml(feed, "Default News", "https://example.com/feed")).toEqual([
      {
        title: "Community recycling program expands",
        publisher: "Example News",
        date: "2026-12-21T12:00:00.000Z",
        link: "https://example.com/story?x=1&y=2",
        description: "Local plastic recycling news.",
      },
    ]);
  });

  it("parses Atom links and limits descriptions to 200 characters", () => {
    const longDescription = "waste ".repeat(40);
    const feed = `<feed xmlns="http://www.w3.org/2005/Atom">
      <entry>
        <title>Waste and water report</title>
        <link rel="alternate" href="/report"/>
        <updated>2026-12-20T08:00:00Z</updated>
        <summary>${longDescription}</summary>
      </entry>
    </feed>`;

    const [item] = parseFeedXml(feed, "Atom Publisher", "https://example.com/feed");
    expect(item?.publisher).toBe("Atom Publisher");
    expect(item?.link).toBe("https://example.com/report");
    expect(item?.date).toBe("2026-12-20T08:00:00.000Z");
    expect(item?.description.length).toBe(200);
  });

  it("rejects non-feed responses", () => {
    expect(() => parseFeedXml("<html>Not a feed</html>", "Example", "https://example.com")).toThrow(
      "Response is not an RSS or Atom feed",
    );
  });

  it("deduplicates by link, sorts newest first and limits each section to eight", () => {
    const items = Array.from({ length: 10 }, (_, index) => ({
      title: `Recycling story ${index}`,
      publisher: "Example News",
      date: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
      link: `https://example.com/story-${index}`,
      description: "",
      section: "nepal" as const,
    }));
    const duplicate: LiveNewsItem & { section: "nepal" } = {
      ...items[9]!,
      publisher: "Another Publisher",
    };

    const result = groupLiveNewsItems([...items, duplicate]);

    expect(result.nepal).toHaveLength(8);
    expect(result.nepal[0]?.title).toBe("Recycling story 9");
    expect(result.nepal.filter((item) => item.link === duplicate.link)).toHaveLength(1);
    expect(result.world).toEqual([]);
  });

  it("keeps only items published in the last 30 days", () => {
    const now = new Date("2026-12-25T12:00:00.000Z");
    const item = (date: string | null, title: string): LiveNewsItem => ({
      title,
      publisher: "Example News",
      date,
      link: `https://example.com/${title.replaceAll(" ", "-")}`,
      description: "",
    });

    expect(
      filterRecentNews(
        [
          item("2026-12-01T12:00:00.000Z", "Recent recycling"),
          item("2026-11-24T11:59:59.000Z", "Old waste"),
          item("2026-12-26T12:00:00.000Z", "Future climate"),
          item(null, "Undated plastic"),
        ],
        now,
      ).map(({ title }) => title),
    ).toEqual(["Recent recycling"]);
  });

  it("selects the three newest unique items for the Home news strip", () => {
    const items = Array.from({ length: 4 }, (_, index) => ({
      title: `Climate story ${index}`,
      publisher: "Example News",
      date: new Date(Date.UTC(2026, 11, 20 + index)).toISOString(),
      link: `https://example.com/story-${index}`,
      description: "",
    }));
    const duplicate = { ...items[3]!, publisher: "Another Publisher" };

    const result = selectLatestHomeNews([...items, duplicate]);

    expect(result).toHaveLength(3);
    expect(result.map(({ title }) => title)).toEqual([
      "Climate story 3",
      "Climate story 2",
      "Climate story 1",
    ]);
  });
});
