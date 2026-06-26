import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

import { apiRequest, getQueryFn } from "./queryClient";

beforeEach(() => {
  mockFetch.mockReset();
});

describe("apiRequest", () => {
  it("makes a GET request without body", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "",
    });

    const res = await apiRequest("GET", "/api/tasks");

    expect(mockFetch).toHaveBeenCalledWith("/api/tasks", {
      method: "GET",
      headers: {},
      body: undefined,
      credentials: "include",
    });
    expect(res.ok).toBe(true);
  });

  it("makes a POST request with JSON body", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => "",
    });

    const data = { title: "New task" };
    await apiRequest("POST", "/api/tasks", data);

    expect(mockFetch).toHaveBeenCalledWith("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
  });

  it("throws on non-ok response", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
      text: async () => "Resource not found",
    });

    await expect(apiRequest("GET", "/api/tasks/999")).rejects.toThrow(
      "404: Resource not found"
    );
  });

  it("uses statusText when response body is empty", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      text: async () => "",
    });

    await expect(apiRequest("GET", "/api/tasks")).rejects.toThrow(
      "500: Internal Server Error"
    );
  });

  it("makes a PATCH request with data", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "",
    });

    await apiRequest("PATCH", "/api/tasks/1", { status: "completed" });

    expect(mockFetch).toHaveBeenCalledWith("/api/tasks/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
      credentials: "include",
    });
  });

  it("makes a DELETE request without body", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 204,
      text: async () => "",
    });

    await apiRequest("DELETE", "/api/tasks/1");

    expect(mockFetch).toHaveBeenCalledWith("/api/tasks/1", {
      method: "DELETE",
      headers: {},
      body: undefined,
      credentials: "include",
    });
  });
});

describe("getQueryFn", () => {
  it("returns data on successful response", async () => {
    const responseData = [{ id: 1, title: "Task 1" }];
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => responseData,
      text: async () => JSON.stringify(responseData),
    });

    const queryFn = getQueryFn({ on401: "throw" });
    const result = await queryFn({
      queryKey: ["/api/tasks"],
      signal: new AbortController().signal,
      meta: undefined,
    });

    expect(result).toEqual(responseData);
    expect(mockFetch).toHaveBeenCalledWith("/api/tasks", {
      credentials: "include",
    });
  });

  it("returns null on 401 when on401 is 'returnNull'", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      statusText: "Unauthorized",
      text: async () => "Unauthorized",
    });

    const queryFn = getQueryFn({ on401: "returnNull" });
    const result = await queryFn({
      queryKey: ["/api/profile"],
      signal: new AbortController().signal,
      meta: undefined,
    });

    expect(result).toBeNull();
  });

  it("throws on 401 when on401 is 'throw'", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      statusText: "Unauthorized",
      text: async () => "Unauthorized",
    });

    const queryFn = getQueryFn({ on401: "throw" });

    await expect(
      queryFn({
        queryKey: ["/api/profile"],
        signal: new AbortController().signal,
        meta: undefined,
      })
    ).rejects.toThrow("401: Unauthorized");
  });

  it("throws on non-401 error regardless of on401 setting", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      text: async () => "Server error",
    });

    const queryFn = getQueryFn({ on401: "returnNull" });

    await expect(
      queryFn({
        queryKey: ["/api/tasks"],
        signal: new AbortController().signal,
        meta: undefined,
      })
    ).rejects.toThrow("500: Server error");
  });

  it("joins queryKey segments for URL", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1 }),
      text: async () => '{"id":1}',
    });

    const queryFn = getQueryFn({ on401: "throw" });
    await queryFn({
      queryKey: ["/api/tasks", "/1"],
      signal: new AbortController().signal,
      meta: undefined,
    });

    expect(mockFetch).toHaveBeenCalledWith("/api/tasks//1", {
      credentials: "include",
    });
  });
});
