import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
import { storage } from "./storage";

export function getUserId(req: any): string {
  return req.user.claims.sub;
}

export function parseIdParam(paramName = "id") {
  return (req: Request, res: Response, next: NextFunction) => {
    const raw = req.params[paramName];
    const id = parseInt(Array.isArray(raw) ? raw[0] : raw);
    if (isNaN(id)) {
      return res.status(400).json({ message: `Invalid ${paramName}` });
    }
    (req as any).parsedId = id;
    next();
  };
}

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed", errors: parsed.error.flatten() });
    }
    (req as any).validatedBody = parsed.data;
    next();
  };
}

export async function requireAdmin(req: any, res: Response, next: NextFunction) {
  const userId = getUserId(req);
  const profile = await storage.getProfile(userId);
  if (profile?.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
}
