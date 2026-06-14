import { Router } from "express";
import { z } from "zod";

import { validateQuery } from "../middleware/validate";
import { getAvailabilityForDate } from "../services/availabilityQuery";

const router: Router = Router();

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  serviceId: z.string().optional(),
  addOnIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((value) =>
      typeof value === "string" ? [value] : (value ?? [])
    ),
});

router.get("/", validateQuery(querySchema), async (req, res, next) => {
  try {
    const { date, serviceId, addOnIds } = req.query as z.infer<
      typeof querySchema
    >;
    const data = await getAvailabilityForDate({ date, serviceId, addOnIds });

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
