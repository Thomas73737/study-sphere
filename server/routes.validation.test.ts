import { describe, it, expect } from "vitest";
import { z } from "zod";

const taskCreateSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(5000).optional().nullable(),
  subject: z.string().max(200).optional().nullable(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  dueDate: z.string().optional().nullable(),
  estimatedMinutes: z.number().int().min(1).max(1440).optional().nullable(),
});

const taskUpdateSchema = taskCreateSchema.partial();

const pomodoroCreateSchema = z.object({
  taskId: z.number().int().optional().nullable(),
  duration: z.number().int().min(1).max(120),
  breakDuration: z.number().int().min(1).max(60),
  completed: z.boolean(),
});

const fileUploadBodySchema = z.object({
  taskId: z.string().optional().nullable(),
});

const roleUpdateSchema = z.object({
  role: z.enum(["student", "admin"]),
});

describe("taskCreateSchema", () => {
  it("accepts a valid task with only title", () => {
    const result = taskCreateSchema.safeParse({ title: "Study math" });
    expect(result.success).toBe(true);
  });

  it("accepts a full task with all fields", () => {
    const result = taskCreateSchema.safeParse({
      title: "Complete homework",
      description: "Chapters 1-3",
      subject: "Physics",
      priority: "high",
      status: "pending",
      dueDate: "2025-12-31T00:00:00.000Z",
      estimatedMinutes: 60,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty title", () => {
    const result = taskCreateSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("rejects title exceeding 500 chars", () => {
    const result = taskCreateSchema.safeParse({ title: "a".repeat(501) });
    expect(result.success).toBe(false);
  });

  it("rejects description exceeding 5000 chars", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      description: "a".repeat(5001),
    });
    expect(result.success).toBe(false);
  });

  it("rejects subject exceeding 200 chars", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      subject: "a".repeat(201),
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid priority", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      priority: "critical",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid status", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      status: "done",
    });
    expect(result.success).toBe(false);
  });

  it("rejects estimatedMinutes < 1", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      estimatedMinutes: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects estimatedMinutes > 1440", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      estimatedMinutes: 1441,
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-integer estimatedMinutes", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      estimatedMinutes: 30.5,
    });
    expect(result.success).toBe(false);
  });

  it("accepts null for optional nullable fields", () => {
    const result = taskCreateSchema.safeParse({
      title: "Valid title",
      description: null,
      subject: null,
      dueDate: null,
      estimatedMinutes: null,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing title entirely", () => {
    const result = taskCreateSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("taskUpdateSchema", () => {
  it("accepts an empty object (all fields optional)", () => {
    const result = taskUpdateSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts partial update with just title", () => {
    const result = taskUpdateSchema.safeParse({ title: "Updated title" });
    expect(result.success).toBe(true);
  });

  it("accepts partial update with just status", () => {
    const result = taskUpdateSchema.safeParse({ status: "completed" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid priority in update", () => {
    const result = taskUpdateSchema.safeParse({ priority: "urgent" });
    expect(result.success).toBe(false);
  });
});

describe("pomodoroCreateSchema", () => {
  it("accepts valid pomodoro session", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 25,
      breakDuration: 5,
      completed: false,
    });
    expect(result.success).toBe(true);
  });

  it("accepts session with taskId", () => {
    const result = pomodoroCreateSchema.safeParse({
      taskId: 1,
      duration: 50,
      breakDuration: 10,
      completed: true,
    });
    expect(result.success).toBe(true);
  });

  it("accepts null taskId", () => {
    const result = pomodoroCreateSchema.safeParse({
      taskId: null,
      duration: 25,
      breakDuration: 5,
      completed: false,
    });
    expect(result.success).toBe(true);
  });

  it("rejects duration < 1", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 0,
      breakDuration: 5,
      completed: false,
    });
    expect(result.success).toBe(false);
  });

  it("rejects duration > 120", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 121,
      breakDuration: 5,
      completed: false,
    });
    expect(result.success).toBe(false);
  });

  it("rejects breakDuration < 1", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 25,
      breakDuration: 0,
      completed: false,
    });
    expect(result.success).toBe(false);
  });

  it("rejects breakDuration > 60", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 25,
      breakDuration: 61,
      completed: false,
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing completed field", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 25,
      breakDuration: 5,
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-boolean completed", () => {
    const result = pomodoroCreateSchema.safeParse({
      duration: 25,
      breakDuration: 5,
      completed: "yes",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing required fields", () => {
    const result = pomodoroCreateSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("fileUploadBodySchema", () => {
  it("accepts empty object", () => {
    const result = fileUploadBodySchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts taskId as string", () => {
    const result = fileUploadBodySchema.safeParse({ taskId: "42" });
    expect(result.success).toBe(true);
  });

  it("accepts null taskId", () => {
    const result = fileUploadBodySchema.safeParse({ taskId: null });
    expect(result.success).toBe(true);
  });
});

describe("roleUpdateSchema", () => {
  it("accepts student role", () => {
    const result = roleUpdateSchema.safeParse({ role: "student" });
    expect(result.success).toBe(true);
  });

  it("accepts admin role", () => {
    const result = roleUpdateSchema.safeParse({ role: "admin" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid role", () => {
    const result = roleUpdateSchema.safeParse({ role: "moderator" });
    expect(result.success).toBe(false);
  });

  it("rejects missing role", () => {
    const result = roleUpdateSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects empty string role", () => {
    const result = roleUpdateSchema.safeParse({ role: "" });
    expect(result.success).toBe(false);
  });
});
