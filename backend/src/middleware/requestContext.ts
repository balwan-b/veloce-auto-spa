import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export interface RequestWithId extends Request {
  id: string;
}

export function requestContext(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const requestId = req.header("x-request-id") || randomUUID();
  (req as RequestWithId).id = requestId;
  res.setHeader("x-request-id", requestId);
  next();
}

export function getRequestId(req: Request) {
  return (req as Partial<RequestWithId>).id ?? "unknown";
}
