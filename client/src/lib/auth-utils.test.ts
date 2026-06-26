import { describe, it, expect } from "vitest";
import { isUnauthorizedError } from "./auth-utils";

describe("isUnauthorizedError", () => {
  it("returns true for a 401 Unauthorized error", () => {
    const error = new Error("401: Unauthorized");
    expect(isUnauthorizedError(error)).toBe(true);
  });

  it("returns true for 401 with descriptive message", () => {
    const error = new Error("401: Session expired - Unauthorized access");
    expect(isUnauthorizedError(error)).toBe(true);
  });

  it("returns false for a 403 Forbidden error", () => {
    const error = new Error("403: Forbidden");
    expect(isUnauthorizedError(error)).toBe(false);
  });

  it("returns false for a 500 Internal Server Error", () => {
    const error = new Error("500: Internal Server Error");
    expect(isUnauthorizedError(error)).toBe(false);
  });

  it("returns false for an empty error message", () => {
    const error = new Error("");
    expect(isUnauthorizedError(error)).toBe(false);
  });

  it("returns false for a generic error", () => {
    const error = new Error("Something went wrong");
    expect(isUnauthorizedError(error)).toBe(false);
  });

  it("returns false when 401 is not at the start", () => {
    const error = new Error("Error code: 401: Unauthorized");
    expect(isUnauthorizedError(error)).toBe(false);
  });

  it("returns false for 401 without Unauthorized text", () => {
    const error = new Error("401: Bad credentials");
    expect(isUnauthorizedError(error)).toBe(false);
  });

  it("returns true for 401 with leading Unauthorized", () => {
    const error = new Error("401: Unauthorized - please log in");
    expect(isUnauthorizedError(error)).toBe(true);
  });
});
