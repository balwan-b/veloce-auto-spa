import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { VehicleType } from "@veloce/shared";

import { prisma } from "../db";
import { AuthRequest, requireAuth } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { validateBody, validateParams } from "../middleware/validate";
import {
  cancelBooking,
  createBookingWithCheckout,
  getBookingById,
  getBookingBySessionId,
  listBookingsForClerkUser,
} from "../services/booking";

const router: Router = Router();

const createBookingSchema = z.object({
  serviceId: z.string().min(1),
  vehicleType: z.enum(["COUPE", "SEDAN", "SUV", "TRUCK"]),
  scheduledDate: z.string().datetime(),
  timeSlot: z.string().min(1),
  address: z.string().min(5),
  lat: z.number().optional(),
  lng: z.number().optional(),
  notes: z.string().max(500).optional(),
  addOnIds: z.array(z.string()).default([]),
  name: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email(),
});

const paramsSchema = z.object({
  id: z.string().min(1),
});

const sessionParamsSchema = z.object({
  sessionId: z.string().min(1),
});

router.post(
  "/",
  requireAuth,
  validateBody(createBookingSchema),
  async (req, res, next) => {
    try {
      const authReq = req as AuthRequest;
      const body = req.body as z.infer<typeof createBookingSchema>;
      const data = await createBookingWithCheckout(authReq.auth.userId, {
        ...body,
        vehicleType: body.vehicleType as VehicleType,
      });

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        return next(
          new AppError(
            "TIME_SLOT_UNAVAILABLE",
            409,
            "Selected time slot just became unavailable"
          )
        );
      }
      next(error);
    }
  }
);

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const { sessionId } = req.query as { sessionId?: string };

    const user = await prisma.user.findUnique({
      where: { clerkId: authReq.auth.userId },
    });

    if (sessionId) {
      const data = await getBookingBySessionId(
        sessionId,
        authReq.auth.userId,
        user?.role === "ADMIN"
      );

      return res.json({
        success: true,
        data,
      });
    }

    const data = await listBookingsForClerkUser(authReq.auth.userId);

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    return next(error);
  }
});

router.get(
  "/session/:sessionId",
  requireAuth,
  validateParams(sessionParamsSchema),
  async (req, res, next) => {
    try {
      const authReq = req as AuthRequest;
      const { sessionId } = req.params as z.infer<typeof sessionParamsSchema>;
      const user = await prisma.user.findUnique({
        where: { clerkId: authReq.auth.userId },
      });
      const data = await getBookingBySessionId(
        sessionId,
        authReq.auth.userId,
        user?.role === "ADMIN"
      );

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:id",
  requireAuth,
  validateParams(paramsSchema),
  async (req, res, next) => {
    try {
      const authReq = req as AuthRequest;
      const { id } = req.params as z.infer<typeof paramsSchema>;
      const user = await prisma.user.findUnique({
        where: { clerkId: authReq.auth.userId },
      });
      const data = await getBookingById(id, authReq.auth.userId, user?.role === "ADMIN");

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  "/:id/cancel",
  requireAuth,
  validateParams(paramsSchema),
  async (req, res, next) => {
    try {
      const authReq = req as AuthRequest;
      const { id } = req.params as z.infer<typeof paramsSchema>;

      const user = await prisma.user.findUnique({
        where: { clerkId: authReq.auth.userId },
      });
      const data = await cancelBooking(id, authReq.auth.userId, user?.role === "ADMIN");

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
