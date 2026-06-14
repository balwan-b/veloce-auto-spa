import type { NextFunction, Request, Response } from "express";

import { AppError } from "./errorHandler";

interface RateLimitOptions {
  keyPrefix: string;
  limit: number;
  windowMs: number;
}

type Entry = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Entry>();

function getClientKey(req: Request, keyPrefix: string) {
  const forwarded = req.header("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || req.ip || "unknown";
  return `${keyPrefix}:${ip}`;
}

export function rateLimit(options: RateLimitOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = getClientKey(req, options.keyPrefix);
    const now = Date.now();
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      buckets.set(key, {
        count: 1,
        resetAt: now + options.windowMs,
      });
      res.setHeader("x-ratelimit-limit", String(options.limit));
      res.setHeader("x-ratelimit-remaining", String(options.limit - 1));
      return next();
    }

    if (current.count >= options.limit) {
      res.setHeader("retry-after", String(Math.ceil((current.resetAt - now) / 1000)));
      return next(
        new AppError("RATE_LIMITED", 429, "Too many requests. Please try again shortly.")
      );
    }

    current.count += 1;
    buckets.set(key, current);
    res.setHeader("x-ratelimit-limit", String(options.limit));
    res.setHeader("x-ratelimit-remaining", String(options.limit - current.count));
    next();
  };
}
