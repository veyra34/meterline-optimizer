import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitsForTest } from "../src/lib/rate-limit";

describe("rate-limit", () => {
  beforeEach(() => {
    resetRateLimitsForTest();
  });

  it("isolates per-IP and daily counters between parse and reports scopes", () => {
    // Exhaust parse per-IP limit (10 requests)
    for (let i = 0; i < 10; i++) {
      expect(checkRateLimit("1.2.3.4", "parse").allowed).toBe(true);
    }

    const blockedParse = checkRateLimit("1.2.3.4", "parse");
    expect(blockedParse.allowed).toBe(false);
    expect(blockedParse.reason).toContain("AI intake");

    // Same IP must still be allowed to save reports
    expect(checkRateLimit("1.2.3.4", "reports").allowed).toBe(true);
  });

  it("enforces separate limits on the reports scope without affecting parse", () => {
    // Exhaust reports per-IP limit (20 requests)
    for (let i = 0; i < 20; i++) {
      expect(checkRateLimit("5.6.7.8", "reports").allowed).toBe(true);
    }

    const blockedReport = checkRateLimit("5.6.7.8", "reports");
    expect(blockedReport.allowed).toBe(false);
    expect(blockedReport.reason).toContain("report");

    // Same IP still has full parse quota
    expect(checkRateLimit("5.6.7.8", "parse").allowed).toBe(true);
  });

  it("tracks separate daily global caps so reports never exhaust parse daily cap", () => {
    for (let i = 0; i < 250; i++) {
      expect(checkRateLimit(`10.0.0.${i}`, "reports").allowed).toBe(true);
    }

    // Parse daily cap (250) must still be untouched
    expect(checkRateLimit("10.0.1.1", "parse").allowed).toBe(true);
  });
});
