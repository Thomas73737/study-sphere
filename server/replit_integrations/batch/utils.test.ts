import { describe, it, expect, vi } from "vitest";
import { isRateLimitError, batchProcess } from "./utils";

describe("isRateLimitError", () => {
  it("returns true for 429 error message", () => {
    expect(isRateLimitError(new Error("HTTP 429 Too Many Requests"))).toBe(true);
  });

  it("returns true for RATELIMIT_EXCEEDED error", () => {
    expect(isRateLimitError(new Error("RATELIMIT_EXCEEDED: try again later"))).toBe(true);
  });

  it("returns true for quota error", () => {
    expect(isRateLimitError(new Error("Quota exceeded for this model"))).toBe(true);
  });

  it("returns true for rate limit error (case insensitive)", () => {
    expect(isRateLimitError(new Error("Rate Limit reached"))).toBe(true);
  });

  it("returns false for a generic error", () => {
    expect(isRateLimitError(new Error("Connection timeout"))).toBe(false);
  });

  it("returns false for a 500 error", () => {
    expect(isRateLimitError(new Error("500 Internal Server Error"))).toBe(false);
  });

  it("handles non-Error types (string)", () => {
    expect(isRateLimitError("429 error")).toBe(true);
  });

  it("handles non-Error types (object)", () => {
    expect(isRateLimitError({ message: "429 error" })).toBe(false);
  });

  it("returns false for an empty error message", () => {
    expect(isRateLimitError(new Error(""))).toBe(false);
  });
});

describe("batchProcess", () => {
  it("processes all items and returns results in order", async () => {
    const items = [1, 2, 3];
    const processor = vi.fn(async (item: number) => item * 2);

    const results = await batchProcess(items, processor);

    expect(results).toEqual([2, 4, 6]);
    expect(processor).toHaveBeenCalledTimes(3);
  });

  it("returns empty array for empty input", async () => {
    const results = await batchProcess([], async () => "nope");
    expect(results).toEqual([]);
  });

  it("calls onProgress callback for each item", async () => {
    const items = ["a", "b", "c"];
    const onProgress = vi.fn();

    await batchProcess(items, async (item) => item.toUpperCase(), {
      onProgress,
    });

    expect(onProgress).toHaveBeenCalledTimes(3);
    expect(onProgress).toHaveBeenCalledWith(expect.any(Number), 3, expect.any(String));
  });

  it("respects concurrency option", async () => {
    let running = 0;
    let maxRunning = 0;
    const items = [1, 2, 3, 4, 5];

    await batchProcess(
      items,
      async (item) => {
        running++;
        maxRunning = Math.max(maxRunning, running);
        await new Promise((r) => setTimeout(r, 10));
        running--;
        return item;
      },
      { concurrency: 2 }
    );

    expect(maxRunning).toBeLessThanOrEqual(2);
  });

  it("throws immediately for non-rate-limit errors", async () => {
    const processor = vi.fn(async () => {
      throw new Error("Database connection failed");
    });

    await expect(batchProcess([1], processor)).rejects.toThrow();
    expect(processor).toHaveBeenCalledTimes(1);
  });

  it("processes single item correctly", async () => {
    const results = await batchProcess([42], async (item) => `result-${item}`);
    expect(results).toEqual(["result-42"]);
  });

  it("passes index to processor", async () => {
    const processor = vi.fn(async (_item: string, index: number) => index);
    const results = await batchProcess(["a", "b", "c"], processor);
    expect(results).toEqual([0, 1, 2]);
  });
});
