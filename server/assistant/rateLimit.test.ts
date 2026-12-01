// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rateLimit";

describe("rate limiter", () => {
  it("allows requests again once the window has passed", () => {
    let time = 0;
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60_000, now: () => time });

    expect(limiter.check("a").allowed).toBe(true);
    time = 10_000;
    expect(limiter.check("a").allowed).toBe(true);
    const blocked = limiter.check("a");
    expect(blocked).toEqual({ allowed: false, retryAfterSeconds: 50 });

    time = 60_001; // the first request has left the window
    expect(limiter.check("a").allowed).toBe(true);
  });
});
