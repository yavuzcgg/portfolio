import { describe, expect, it } from "vitest";
import { scoreSpam } from "@/lib/spam";

const base = { name: "Ayşe Yılmaz", email: "ayse@example.com" };

describe("scoreSpam", () => {
  it("lets a normal recruiter message through", () => {
    const verdict = scoreSpam({
      ...base,
      message:
        "Hi Yavuz, we have a backend .NET position on our team. Would you be open to a short call next week?",
      elapsedMs: 45_000,
    });
    expect(verdict.spam).toBe(false);
  });

  it("flags a typical SEO template", () => {
    const verdict = scoreSpam({
      ...base,
      message:
        "Hello yavuzcelik.com, we can get your website on Google's first page with guaranteed SEO ranking and backlinks. Reply to this email for a quote.",
      elapsedMs: 60_000,
    });
    expect(verdict.spam).toBe(true);
    expect(verdict.reasons).toContain("greeting-addresses-domain");
  });

  it("adds score for submissions faster than a human could type", () => {
    const slow = scoreSpam({ ...base, message: "Merhaba, tanışmak isterim.", elapsedMs: 20_000 });
    const fast = scoreSpam({ ...base, message: "Merhaba, tanışmak isterim.", elapsedMs: 800 });
    expect(fast.score - slow.score).toBe(3);
    expect(fast.reasons.some((r) => r.startsWith("too-fast"))).toBe(true);
  });

  it("ignores an unknown or negative elapsed time", () => {
    const unknown = scoreSpam({ ...base, message: "Merhaba, tanışmak isterim." });
    const negative = scoreSpam({ ...base, message: "Merhaba, tanışmak isterim.", elapsedMs: -5 });
    expect(unknown.score).toBe(0);
    expect(negative.score).toBe(0);
  });

  it("counts several links", () => {
    const verdict = scoreSpam({
      ...base,
      message: "See https://a.example and https://b.example and www.c.example",
      elapsedMs: 30_000,
    });
    expect(verdict.reasons).toContain("urls:3");
  });

  it("counts each keyword pattern once, however often it repeats", () => {
    const once = scoreSpam({ ...base, message: "seo", elapsedMs: 30_000 });
    const many = scoreSpam({ ...base, message: "seo seo seo seo", elapsedMs: 30_000 });
    expect(many.score).toBe(once.score);
  });
});
