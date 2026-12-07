import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth.ts';

interface RateLimitStore {
  increment: (key: string, windowMs: number) => Promise<{ count: number; resetAt: number }>;
}

class MemoryStore implements RateLimitStore {
  private hits = new Map<string, { count: number; resetAt: number }>();

  async increment(key: string, windowMs: number) {
    const now = Date.now();
    const entry = this.hits.get(key);

    if (!entry || now > entry.resetAt) {
      const newEntry = { count: 1, resetAt: now + windowMs };
      this.hits.set(key, newEntry);
      return newEntry;
    }

    entry.count++;
    return entry;
  }
}

const activeRateLimitStore: RateLimitStore = new MemoryStore();

export function createRateLimiter(
  windowMs: number,
  maxRequests: number,
  store: RateLimitStore = activeRateLimitStore
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = req.ip ?? 'unknown';
      const result = await store.increment(key, windowMs);

      if (result.count > maxRequests) {
        return res.status(429).json({
          error: 'طلبات كثيرة جداً. يرجى الانتظار قليلاً.',
          retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000),
        });
      }
      next();
    } catch {
      next();
    }
  };
}

export const ipApiLimiter = createRateLimiter(60_000, 60);

export const userGeminiLimiter = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const key = req.user?.uid || req.ip || 'unknown';
    const result = await activeRateLimitStore.increment(`gemini:${key}`, 60_000);
    if (result.count > 30) {
      return res.status(429).json({
        error: 'تم تجاوز الحد المسموح من طلبات الذكاء الاصطناعي (30 طلب/دقيقة). يرجى الانتظار دقيقة واحدة.',
        retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000),
      });
    }
    next();
  } catch {
    next();
  }
};
