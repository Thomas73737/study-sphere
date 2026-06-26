import { describe, it, expect } from "vitest";
import { reducer } from "./use-toast";

function makeToast(id: string, overrides = {}) {
  return { id, open: true, onOpenChange: () => {}, ...overrides };
}

describe("toast reducer", () => {
  describe("ADD_TOAST", () => {
    it("adds a toast to an empty list", () => {
      const state = { toasts: [] };
      const toast = makeToast("1");
      const result = reducer(state, { type: "ADD_TOAST", toast });
      expect(result.toasts).toHaveLength(1);
      expect(result.toasts[0].id).toBe("1");
    });

    it("prepends new toast to the beginning", () => {
      const state = { toasts: [makeToast("1")] };
      const newToast = makeToast("2");
      const result = reducer(state, { type: "ADD_TOAST", toast: newToast });
      expect(result.toasts[0].id).toBe("2");
    });

    it("limits toasts to TOAST_LIMIT (1)", () => {
      const state = { toasts: [makeToast("1")] };
      const result = reducer(state, {
        type: "ADD_TOAST",
        toast: makeToast("2"),
      });
      expect(result.toasts).toHaveLength(1);
      expect(result.toasts[0].id).toBe("2");
    });
  });

  describe("UPDATE_TOAST", () => {
    it("updates a specific toast by id", () => {
      const state = {
        toasts: [makeToast("1", { title: "Original" })],
      };
      const result = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "1", title: "Updated" },
      });
      expect(result.toasts[0].title).toBe("Updated");
    });

    it("does not modify other toasts", () => {
      const state = {
        toasts: [makeToast("1", { title: "First" })],
      };
      const result = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "nonexistent", title: "Nope" },
      });
      expect(result.toasts[0].title).toBe("First");
    });

    it("preserves existing fields when updating", () => {
      const state = {
        toasts: [makeToast("1", { title: "Title", description: "Desc" })],
      };
      const result = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "1", title: "New Title" },
      });
      expect(result.toasts[0].title).toBe("New Title");
      expect(result.toasts[0].description).toBe("Desc");
    });
  });

  describe("DISMISS_TOAST", () => {
    it("sets open to false for a specific toast", () => {
      const state = { toasts: [makeToast("1")] };
      const result = reducer(state, {
        type: "DISMISS_TOAST",
        toastId: "1",
      });
      expect(result.toasts[0].open).toBe(false);
    });

    it("does not dismiss other toasts when toastId is specified", () => {
      const state = {
        toasts: [makeToast("1")],
      };
      const result = reducer(state, {
        type: "DISMISS_TOAST",
        toastId: "2",
      });
      expect(result.toasts[0].open).toBe(true);
    });

    it("dismisses all toasts when no toastId is given", () => {
      const state = {
        toasts: [makeToast("1")],
      };
      const result = reducer(state, { type: "DISMISS_TOAST" });
      expect(result.toasts.every((t) => t.open === false)).toBe(true);
    });
  });

  describe("REMOVE_TOAST", () => {
    it("removes a specific toast by id", () => {
      const state = {
        toasts: [makeToast("1")],
      };
      const result = reducer(state, {
        type: "REMOVE_TOAST",
        toastId: "1",
      });
      expect(result.toasts).toHaveLength(0);
    });

    it("does not remove other toasts", () => {
      const state = {
        toasts: [makeToast("1")],
      };
      const result = reducer(state, {
        type: "REMOVE_TOAST",
        toastId: "nonexistent",
      });
      expect(result.toasts).toHaveLength(1);
    });

    it("removes all toasts when toastId is undefined", () => {
      const state = {
        toasts: [makeToast("1")],
      };
      const result = reducer(state, { type: "REMOVE_TOAST" });
      expect(result.toasts).toHaveLength(0);
    });
  });
});
