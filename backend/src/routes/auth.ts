import { Router } from "express";

import { AuthRequest, requireAuth } from "../middleware/auth";
import { prisma } from "../db";
import { serializeUser } from "../services/user";
import { AppError } from "../middleware/errorHandler";

const router: Router = Router();

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const user = await prisma.user.findUnique({
      where: { id: authReq.auth.dbUserId },
    });

    if (!user) {
      throw new AppError("USER_NOT_FOUND", 404, "User record not found");
    }

    res.json({
      success: true,
      data: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
