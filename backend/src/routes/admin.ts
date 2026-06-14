import { Router } from "express";
import type { BookingStatus } from "@prisma/client";
import { z } from "zod";

import { requireAdmin, requireAuth } from "../middleware/auth";
import { validateBody, validateParams, validateQuery } from "../middleware/validate";
import {
  blockAvailabilityDate,
  getAdminAnalytics,
  listAdminClients,
  listAdminBookings,
  listAvailabilityBlocks,
  unblockAvailabilityDate,
  updateBookingStatus,
} from "../services/admin";

const router: Router = Router();

const updateBookingStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
});

const blockDateSchema = z.object({
  blockedDate: z.string().datetime(),
  reason: z.string().max(200).optional(),
});

const bookingsQuerySchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .optional(),
  search: z.string().optional(),
  date: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

const clientsQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

router.get(
  "/bookings",
  requireAuth,
  requireAdmin,
  validateQuery(bookingsQuerySchema),
  async (req, res, next) => {
    try {
      const { status, search, date, page, limit } = req.query as unknown as z.infer<
        typeof bookingsQuerySchema
      >;
      const data = await listAdminBookings({
        status: status as BookingStatus | undefined,
        search,
        date,
        page,
        limit,
      });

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
  "/clients",
  requireAuth,
  requireAdmin,
  validateQuery(clientsQuerySchema),
  async (req, res, next) => {
    try {
      const { search, page, limit } = req.query as unknown as z.infer<
        typeof clientsQuerySchema
      >;
      const data = await listAdminClients({
        search,
        page,
        limit,
      });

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
  "/bookings/:id/status",
  requireAuth,
  requireAdmin,
  validateParams(z.object({ id: z.string().min(1) })),
  validateBody(updateBookingStatusSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body as z.infer<typeof updateBookingStatusSchema>;
      const data = await updateBookingStatus(id, status as BookingStatus);

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/analytics", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const data = await getAdminAnalytics();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/availability/block",
  requireAuth,
  requireAdmin,
  validateBody(blockDateSchema),
  async (req, res, next) => {
    try {
      const { blockedDate, reason } = req.body as z.infer<typeof blockDateSchema>;
      const data = await blockAvailabilityDate(blockedDate, reason);

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/availability/blocks", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const data = await listAvailabilityBlocks();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

router.delete(
  "/availability/block/:id",
  requireAuth,
  requireAdmin,
  validateParams(z.object({ id: z.string().min(1) })),
  async (req, res, next) => {
    try {
      const data = await unblockAvailabilityDate(req.params.id);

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
