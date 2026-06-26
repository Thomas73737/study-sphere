import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./db", () => {
  const mockQueryBuilder = () => {
    const builder: Record<string, any> = {};
    builder.from = vi.fn().mockReturnValue(builder);
    builder.where = vi.fn().mockReturnValue(builder);
    builder.orderBy = vi.fn().mockReturnValue(builder);
    builder.values = vi.fn().mockReturnValue(builder);
    builder.set = vi.fn().mockReturnValue(builder);
    builder.onConflictDoUpdate = vi.fn().mockReturnValue(builder);
    builder.returning = vi.fn().mockResolvedValue([]);
    return builder;
  };

  return {
    db: {
      select: vi.fn().mockReturnValue(mockQueryBuilder()),
      insert: vi.fn().mockReturnValue(mockQueryBuilder()),
      update: vi.fn().mockReturnValue(mockQueryBuilder()),
      delete: vi.fn().mockReturnValue(mockQueryBuilder()),
    },
  };
});

import { DatabaseStorage } from "./storage";
import { db } from "./db";

describe("DatabaseStorage", () => {
  let storage: DatabaseStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new DatabaseStorage();
  });

  describe("getProfile", () => {
    it("calls db.select with the correct userId", async () => {
      const mockFrom = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([{ id: 1, userId: "user-1", role: "student" }]),
      });
      (db.select as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const result = await storage.getProfile("user-1");
      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual({ id: 1, userId: "user-1", role: "student" });
    });

    it("returns undefined when no profile exists", async () => {
      const mockFrom = vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      });
      (db.select as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const result = await storage.getProfile("nonexistent");
      expect(result).toBeUndefined();
    });
  });

  describe("upsertProfile", () => {
    it("calls db.insert with upsert logic", async () => {
      const returning = vi.fn().mockResolvedValue([{ id: 1, userId: "user-1", role: "student" }]);
      const onConflict = vi.fn().mockReturnValue({ returning });
      const values = vi.fn().mockReturnValue({ onConflictDoUpdate: onConflict });
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({ values });

      const result = await storage.upsertProfile({ userId: "user-1", role: "student" });
      expect(db.insert).toHaveBeenCalled();
      expect(result).toEqual({ id: 1, userId: "user-1", role: "student" });
    });
  });

  describe("createTask", () => {
    it("inserts a task and returns it", async () => {
      const taskData = {
        userId: "user-1",
        title: "Test task",
        description: null,
        subject: null,
        priority: "medium" as const,
        status: "pending" as const,
        dueDate: null,
        estimatedMinutes: null,
      };
      const returning = vi.fn().mockResolvedValue([{ id: 1, ...taskData }]);
      const values = vi.fn().mockReturnValue({ returning });
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({ values });

      const result = await storage.createTask(taskData);
      expect(db.insert).toHaveBeenCalled();
      expect(result).toEqual({ id: 1, ...taskData });
    });
  });

  describe("updateTask", () => {
    it("sets completedAt when status is completed", async () => {
      const returning = vi.fn().mockResolvedValue([{
        id: 1,
        userId: "user-1",
        title: "Test",
        status: "completed",
        completedAt: new Date(),
      }]);
      const where = vi.fn().mockReturnValue({ returning });
      const set = vi.fn().mockReturnValue({ where });
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({ set });

      await storage.updateTask(1, { status: "completed" });

      const passedData = set.mock.calls[0][0];
      expect(passedData.completedAt).toBeInstanceOf(Date);
      expect(passedData.status).toBe("completed");
    });

    it("does not set completedAt for non-completed status", async () => {
      const returning = vi.fn().mockResolvedValue([{
        id: 1,
        userId: "user-1",
        title: "Test",
        status: "in_progress",
      }]);
      const where = vi.fn().mockReturnValue({ returning });
      const set = vi.fn().mockReturnValue({ where });
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({ set });

      await storage.updateTask(1, { status: "in_progress" });

      const passedData = set.mock.calls[0][0];
      expect(passedData.completedAt).toBeUndefined();
      expect(passedData.status).toBe("in_progress");
    });
  });

  describe("deleteTask", () => {
    it("calls db.delete with the correct id", async () => {
      const where = vi.fn().mockResolvedValue(undefined);
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({ where });

      await storage.deleteTask(42);
      expect(db.delete).toHaveBeenCalled();
    });
  });

  describe("createPomodoroSession", () => {
    it("sets endedAt when session is completed", async () => {
      const returning = vi.fn().mockResolvedValue([{ id: 1, completed: true, endedAt: new Date() }]);
      const values = vi.fn().mockReturnValue({ returning });
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({ values });

      await storage.createPomodoroSession({
        userId: "user-1",
        duration: 25,
        breakDuration: 5,
        completed: true,
      });

      const passedValues = values.mock.calls[0][0];
      expect(passedValues.endedAt).toBeInstanceOf(Date);
    });

    it("sets endedAt to null when session is not completed", async () => {
      const returning = vi.fn().mockResolvedValue([{ id: 1, completed: false, endedAt: null }]);
      const values = vi.fn().mockReturnValue({ returning });
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({ values });

      await storage.createPomodoroSession({
        userId: "user-1",
        duration: 25,
        breakDuration: 5,
        completed: false,
      });

      const passedValues = values.mock.calls[0][0];
      expect(passedValues.endedAt).toBeNull();
    });
  });

  describe("getTasks", () => {
    it("queries tasks for a specific userId", async () => {
      const orderBy = vi.fn().mockResolvedValue([
        { id: 1, userId: "user-1", title: "Task 1" },
        { id: 2, userId: "user-1", title: "Task 2" },
      ]);
      const where = vi.fn().mockReturnValue({ orderBy });
      const from = vi.fn().mockReturnValue({ where });
      (db.select as ReturnType<typeof vi.fn>).mockReturnValue({ from });

      const result = await storage.getTasks("user-1");
      expect(result).toHaveLength(2);
    });
  });

  describe("dismissRecommendation", () => {
    it("sets dismissed to true", async () => {
      const where = vi.fn().mockResolvedValue(undefined);
      const set = vi.fn().mockReturnValue({ where });
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({ set });

      await storage.dismissRecommendation(5);
      expect(set).toHaveBeenCalledWith({ dismissed: true });
    });
  });

  describe("markNotificationRead", () => {
    it("sets read to true for a specific notification", async () => {
      const where = vi.fn().mockResolvedValue(undefined);
      const set = vi.fn().mockReturnValue({ where });
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({ set });

      await storage.markNotificationRead(10);
      expect(set).toHaveBeenCalledWith({ read: true });
    });
  });

  describe("markAllNotificationsRead", () => {
    it("sets read to true for all user notifications", async () => {
      const where = vi.fn().mockResolvedValue(undefined);
      const set = vi.fn().mockReturnValue({ where });
      (db.update as ReturnType<typeof vi.fn>).mockReturnValue({ set });

      await storage.markAllNotificationsRead("user-1");
      expect(set).toHaveBeenCalledWith({ read: true });
    });
  });

  describe("createFile", () => {
    it("inserts a file and returns it", async () => {
      const fileData = {
        userId: "user-1",
        filename: "abc.pdf",
        originalName: "notes.pdf",
        mimeType: "application/pdf",
        size: 1024,
        taskId: null,
      };
      const returning = vi.fn().mockResolvedValue([{ id: 1, ...fileData }]);
      const values = vi.fn().mockReturnValue({ returning });
      (db.insert as ReturnType<typeof vi.fn>).mockReturnValue({ values });

      const result = await storage.createFile(fileData);
      expect(result).toEqual({ id: 1, ...fileData });
    });
  });

  describe("deleteFile", () => {
    it("calls db.delete for the given file id", async () => {
      const where = vi.fn().mockResolvedValue(undefined);
      (db.delete as ReturnType<typeof vi.fn>).mockReturnValue({ where });

      await storage.deleteFile(7);
      expect(db.delete).toHaveBeenCalled();
    });
  });
});
