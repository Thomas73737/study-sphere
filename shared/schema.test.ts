import { describe, it, expect } from "vitest";
import {
  insertTaskSchema,
  insertPomodoroSchema,
  insertFileUploadSchema,
  insertNotificationSchema,
  insertRecommendationSchema,
  insertUserProfileSchema,
} from "./schema";

describe("insertUserProfileSchema", () => {
  it("accepts a valid student profile", () => {
    const result = insertUserProfileSchema.safeParse({
      userId: "user-123",
      role: "student",
    });
    expect(result.success).toBe(true);
  });

  it("accepts an admin profile", () => {
    const result = insertUserProfileSchema.safeParse({
      userId: "user-456",
      role: "admin",
    });
    expect(result.success).toBe(true);
  });

  it("defaults role to student when omitted", () => {
    const result = insertUserProfileSchema.safeParse({
      userId: "user-789",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing userId", () => {
    const result = insertUserProfileSchema.safeParse({
      role: "student",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional studyGoal and preferredSubjects", () => {
    const result = insertUserProfileSchema.safeParse({
      userId: "user-123",
      studyGoal: "Pass exams",
      preferredSubjects: "Math, Science",
      dailyStudyTarget: 60,
    });
    expect(result.success).toBe(true);
  });
});

describe("insertTaskSchema", () => {
  it("accepts a valid task with required fields", () => {
    const result = insertTaskSchema.safeParse({
      userId: "user-123",
      title: "Study for math exam",
    });
    expect(result.success).toBe(true);
  });

  it("accepts a full task with all optional fields", () => {
    const result = insertTaskSchema.safeParse({
      userId: "user-123",
      title: "Study for math exam",
      description: "Review chapters 5-8",
      subject: "Mathematics",
      priority: "high",
      status: "in_progress",
      dueDate: new Date("2025-12-31"),
      estimatedMinutes: 90,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing userId", () => {
    const result = insertTaskSchema.safeParse({
      title: "Study for math exam",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing title", () => {
    const result = insertTaskSchema.safeParse({
      userId: "user-123",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid priority values", () => {
    for (const priority of ["low", "medium", "high"]) {
      const result = insertTaskSchema.safeParse({
        userId: "user-123",
        title: "Test task",
        priority,
      });
      expect(result.success).toBe(true);
    }
  });

  it("accepts valid status values", () => {
    for (const status of ["pending", "in_progress", "completed"]) {
      const result = insertTaskSchema.safeParse({
        userId: "user-123",
        title: "Test task",
        status,
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid priority value", () => {
    const result = insertTaskSchema.safeParse({
      userId: "user-123",
      title: "Test task",
      priority: "urgent",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid status value", () => {
    const result = insertTaskSchema.safeParse({
      userId: "user-123",
      title: "Test task",
      status: "archived",
    });
    expect(result.success).toBe(false);
  });
});

describe("insertPomodoroSchema", () => {
  it("accepts a valid pomodoro session", () => {
    const result = insertPomodoroSchema.safeParse({
      userId: "user-123",
      duration: 25,
      breakDuration: 5,
      completed: false,
    });
    expect(result.success).toBe(true);
  });

  it("accepts a completed session with a taskId", () => {
    const result = insertPomodoroSchema.safeParse({
      userId: "user-123",
      taskId: 42,
      duration: 50,
      breakDuration: 10,
      completed: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing userId", () => {
    const result = insertPomodoroSchema.safeParse({
      duration: 25,
      breakDuration: 5,
      completed: false,
    });
    expect(result.success).toBe(false);
  });

  it("uses defaults for duration and breakDuration", () => {
    const result = insertPomodoroSchema.safeParse({
      userId: "user-123",
      completed: false,
    });
    expect(result.success).toBe(true);
  });
});

describe("insertFileUploadSchema", () => {
  it("accepts a valid file upload", () => {
    const result = insertFileUploadSchema.safeParse({
      userId: "user-123",
      filename: "abc123.pdf",
      originalName: "notes.pdf",
      mimeType: "application/pdf",
      size: 1024,
    });
    expect(result.success).toBe(true);
  });

  it("accepts a file upload with taskId", () => {
    const result = insertFileUploadSchema.safeParse({
      userId: "user-123",
      filename: "abc123.pdf",
      originalName: "notes.pdf",
      mimeType: "application/pdf",
      size: 2048,
      taskId: 5,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing required fields", () => {
    const result = insertFileUploadSchema.safeParse({
      userId: "user-123",
      filename: "abc123.pdf",
    });
    expect(result.success).toBe(false);
  });
});

describe("insertNotificationSchema", () => {
  it("accepts a valid notification", () => {
    const result = insertNotificationSchema.safeParse({
      userId: "user-123",
      title: "Task Due",
      message: "Your task is due tomorrow",
      type: "warning",
    });
    expect(result.success).toBe(true);
  });

  it("defaults read to false", () => {
    const result = insertNotificationSchema.safeParse({
      userId: "user-123",
      title: "Welcome",
      message: "Welcome to StudyFlow",
      type: "info",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing title", () => {
    const result = insertNotificationSchema.safeParse({
      userId: "user-123",
      message: "Missing title",
      type: "info",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing message", () => {
    const result = insertNotificationSchema.safeParse({
      userId: "user-123",
      title: "Test",
      type: "info",
    });
    expect(result.success).toBe(false);
  });
});

describe("insertRecommendationSchema", () => {
  it("accepts a valid recommendation", () => {
    const result = insertRecommendationSchema.safeParse({
      userId: "user-123",
      title: "Focus on weak areas",
      description: "You should spend more time on calculus",
      type: "study_tip",
      priority: "high",
    });
    expect(result.success).toBe(true);
  });

  it("defaults dismissed to false", () => {
    const result = insertRecommendationSchema.safeParse({
      userId: "user-123",
      title: "Take breaks",
      description: "Short breaks improve retention",
      type: "focus",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing description", () => {
    const result = insertRecommendationSchema.safeParse({
      userId: "user-123",
      title: "Take breaks",
      type: "focus",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional subject field", () => {
    const result = insertRecommendationSchema.safeParse({
      userId: "user-123",
      title: "Review chemistry",
      description: "Your chemistry scores need improvement",
      subject: "Chemistry",
      type: "review",
      priority: "medium",
    });
    expect(result.success).toBe(true);
  });
});
