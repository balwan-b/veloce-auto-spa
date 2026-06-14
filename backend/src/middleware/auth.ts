import type { NextFunction, Request, Response } from "express";
import { getAuth } from "@clerk/express";

import { AppError } from "./errorHandler";
import { syncCurrentUser } from "../services/user";
import { prisma } from "../db";

export interface AuthRequest extends Request {
  auth: {
    userId: string;
    role: "CUSTOMER" | "ADMIN";
    dbUserId: string;
  };
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const auth = getAuth(req);

    if (!auth.userId) {
      return next(
        new AppError("UNAUTHORIZED", 401, "Missing authentication token")
      );
    }

    const user = await syncCurrentUser(prisma, auth.userId);

    (req as AuthRequest).auth = {
      userId: auth.userId,
      role: user.role,
      dbUserId: user.id,
    };

    return next();
  } catch (error) {
    return next(
      error instanceof AppError
        ? error
        : new AppError("UNAUTHORIZED", 401, "Token verification failed")
    );
  }
}

export function requireRole(...roles: Array<"CUSTOMER" | "ADMIN">) {
  return function roleGuard(
    req: Request,
    _res: Response,
    next: NextFunction
  ) {
    const authReq = req as AuthRequest;

    if (!authReq.auth?.userId) {
      return next(new AppError("UNAUTHORIZED", 401, "Authentication required"));
    }

    if (!roles.includes(authReq.auth.role)) {
      return next(
        new AppError(
          "FORBIDDEN",
          403,
          `${roles.join(" or ")} access required`
        )
      );
    }

    return next();
  };
}

export async function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.auth?.userId) {
      return next(new AppError("UNAUTHORIZED", 401, "Authentication required"));
    }

    return requireRole("ADMIN")(req, _res, next);
  } catch (error) {
    return next(error);
  }
}
