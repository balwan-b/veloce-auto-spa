import { VEHICLE_MULTIPLIERS } from "@veloce/shared";

import { prisma } from "../db";
import { AppError } from "../middleware/errorHandler";

export async function listActiveCatalog() {
  const [services, addOns] = await Promise.all([
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ isPopular: "desc" }, { basePrice: "asc" }],
    }),
    prisma.addOn.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    }),
  ]);

  return { services, addOns };
}

export async function getServiceDetailsBySlug(slug: string) {
  const service = await prisma.service.findUnique({
    where: { slug },
  });

  if (!service || !service.isActive) {
    throw new AppError("NOT_FOUND", 404, "Service not found");
  }

  const addOns = await prisma.addOn.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  const pricingMatrix = Object.entries(VEHICLE_MULTIPLIERS).map(
    ([vehicleType, config]) => ({
      vehicleType,
      price: Math.round(service.basePrice * config.multiplier),
    })
  );

  return {
    ...service,
    pricingMatrix,
    addOns,
  };
}
