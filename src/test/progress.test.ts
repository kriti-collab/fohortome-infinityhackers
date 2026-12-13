import { describe, expect, it } from "vitest";
import {
  awardImage,
  checkIn,
  earnedBadges,
  emptyProgress,
  parseProgress,
  totalPoints,
  type Progress,
} from "@/lib/progress/rules";
import { parseWasteAnalysis } from "@/lib/waste/schema";
import { fitWithin } from "@/lib/image";

const at = (d: number, h = 10) => new Date(2026, 0, d, h);

describe("image points", () => {
  it("gives +10 once per distinct image", () => {
    let p = emptyProgress();
    const first = awardImage(p, "a", "Plastic", at(1));
    expect(first.outcome).toBe("awarded");
    p = first.progress;
    expect(totalPoints(p)).toBe(10);
    const again = awardImage(p, "a", "Plastic", at(2));
    expect(again.outcome).toBe("already_awarded");
    expect(totalPoints(again.progress)).toBe(10);
  });

  it("stops at five image awards per local day and resumes the next day", () => {
    let p = emptyProgress();
    for (const fp of ["a", "b", "c", "d", "e"]) p = awardImage(p, fp, "x", at(1)).progress;
    expect(totalPoints(p)).toBe(50);
    expect(awardImage(p, "f", "x", at(1, 23)).outcome).toBe("daily_limit");
    expect(awardImage(p, "f", "x", at(2, 0)).outcome).toBe("awarded");
    expect(earnedBadges(p)).toEqual(["First Upload", "5 Items Sorted"]);
  });
});

describe("challenges", () => {
  it("allows one check-in per day at +5", () => {
    const one = checkIn(emptyProgress(), "sorting-starter", at(1));
    expect(one.outcome).toBe("checked_in");
    expect(totalPoints(one.progress)).toBe(5);
    const dup = checkIn(one.progress, "sorting-starter", at(1, 22));
    expect(dup.outcome).toBe("already_today");
    expect(totalPoints(dup.progress)).toBe(5);
  });

  it("adds the +25 bonus exactly once on completion", () => {
    let p: Progress = emptyProgress();
    let outcome = "";
    for (let d = 1; d <= 5; d++) ({ progress: p, outcome } = checkIn(p, "sorting-starter", at(d)));
    expect(outcome).toBe("completed");
    expect(totalPoints(p)).toBe(5 * 5 + 25);
    const extra = checkIn(p, "sorting-starter", at(6));
    expect(extra.outcome).toBe("already_finished");
    expect(totalPoints(extra.progress)).toBe(50);
    expect(earnedBadges(p)).toEqual(["5-Day Finisher"]);
  });

  it("needs ten days for Less Waste", () => {
    let p: Progress = emptyProgress();
    for (let d = 1; d <= 9; d++) p = checkIn(p, "less-waste", at(d)).progress;
    expect(earnedBadges(p)).toEqual([]);
    p = checkIn(p, "less-waste", at(10)).progress;
    expect(totalPoints(p)).toBe(10 * 5 + 25);
    expect(earnedBadges(p)).toEqual(["10-Day Finisher"]);
  });
});

describe("stored progress", () => {
  it("starts fresh from missing, corrupted or outdated data", () => {
    for (const raw of [null, "", "{not json", "[]", '{"version":0,"points":999}', "42"]) {
      expect(parseProgress(raw)).toEqual(emptyProgress());
    }
  });

  it("drops duplicate check-ins and images that were tampered in", () => {
    const raw = JSON.stringify({
      version: 1,
      images: [
        { fp: "a", day: "2026-01-01" },
        { fp: "a", day: "2026-01-01" },
      ],
      checkins: { "sorting-starter": Array(9).fill("2026-01-01") },
      activity: "nope",
    });
    const p = parseProgress(raw);
    expect(totalPoints(p)).toBe(10 + 5);
    expect(p.activity).toEqual([]);
  });
});

describe("AI answer validation", () => {
  const base = {
    status: "ok",
    itemName: "Plastic bottle",
    category: "plastic",
    material: "PET",
    confidence: "sure",
    reason: "Clear bottle shape.",
  };

  it("accepts a well-formed answer", () => {
    expect(parseWasteAnalysis(base)).toEqual(base);
  });

  it("rejects wrong shapes, unknown categories and extra fields", () => {
    expect(parseWasteAnalysis({ ...base, category: "wood" })).toBeNull();
    expect(parseWasteAnalysis({ ...base, score: 0.93 })).toBeNull();
    expect(parseWasteAnalysis({ status: "ok" })).toBeNull();
    expect(parseWasteAnalysis("plastic")).toBeNull();
  });

  it("downgrades an uncertain 'ok' to unsure instead of trusting it", () => {
    expect(parseWasteAnalysis({ ...base, confidence: "unsure" })?.status).toBe("unsure");
    expect(parseWasteAnalysis({ ...base, category: "unidentified" })?.status).toBe("unsure");
    expect(parseWasteAnalysis({ ...base, itemName: null })?.status).toBe("unsure");
  });
});

describe("image resizing", () => {
  it("caps the longest side at 1024 and keeps the aspect ratio", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1024, height: 768 });
    expect(fitWithin(600, 1200)).toEqual({ width: 512, height: 1024 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});
