import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rateLimited } from "@/lib/rate-limit";

// Modül içi Map testler arasında paylaşılır: her test kendi bucket adını kullanır.
describe("rateLimited", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const opts = { max: 3, windowMs: 60_000 };

  it("allows up to max requests, then blocks", () => {
    const results = Array.from({ length: 4 }, () => rateLimited("t1", "1.1.1.1", opts));
    expect(results).toEqual([false, false, false, true]);
  });

  it("tracks each key separately", () => {
    for (let i = 0; i < 3; i++) rateLimited("t2", "1.1.1.1", opts);
    expect(rateLimited("t2", "1.1.1.1", opts)).toBe(true);
    expect(rateLimited("t2", "2.2.2.2", opts)).toBe(false);
  });

  it("tracks each bucket separately", () => {
    for (let i = 0; i < 4; i++) rateLimited("t3-login", "1.1.1.1", opts);
    expect(rateLimited("t3-contact", "1.1.1.1", opts)).toBe(false);
  });

  it("resets once the window has passed", () => {
    for (let i = 0; i < 4; i++) rateLimited("t4", "1.1.1.1", opts);
    expect(rateLimited("t4", "1.1.1.1", opts)).toBe(true);
    vi.advanceTimersByTime(60_001);
    expect(rateLimited("t4", "1.1.1.1", opts)).toBe(false);
  });
});
