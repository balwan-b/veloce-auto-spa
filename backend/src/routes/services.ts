import { Router } from "express";

import { getServiceDetailsBySlug, listActiveCatalog } from "../services/catalog";

const router: Router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const data = await listActiveCatalog();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const data = await getServiceDetailsBySlug(req.params.slug);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
