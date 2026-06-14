import { type AvailabilityResponse } from "@veloce/shared";

import { prisma } from "../db";
import { AppError } from "../middleware/errorHandler";
import {
  generateTimeSlots,
  getBookingDurationMinutes,
  slotOverlapsBooking,
} from "./availability";

export async function getAvailabilityForDate(input: {
  date: string;
  serviceId?: string;
  addOnIds: string[];
}): Promise<AvailabilityResponse> {
  const requestDate = new Date(`${input.date}T00:00:00.000Z`);

  if (Number.isNaN(requestDate.getTime())) {
    throw new AppError("INVALID_DATE", 400, "Invalid date format");
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (requestDate < today) {
    throw new AppError("PAST_DATE", 400, "Cannot book for past dates");
  }

  const dayOfWeek = requestDate.getUTCDay();
  const nextDate = new Date(requestDate.getTime() + 24 * 60 * 60 * 1000);
  const [rule, blockedDate, service, addOns, bookings] = await Promise.all([
    prisma.availabilityRule.findFirst({
      where: {
        dayOfWeek,
        isBlocked: false,
        blockedDate: null,
      },
    }),
    prisma.availabilityRule.findFirst({
      where: {
        isBlocked: true,
        blockedDate: {
          gte: requestDate,
          lt: nextDate,
        },
      },
    }),
    input.serviceId
      ? prisma.service.findUnique({
          where: { id: input.serviceId },
        })
      : Promise.resolve(null),
    input.addOnIds.length
      ? prisma.addOn.findMany({
          where: {
            id: { in: input.addOnIds },
            isActive: true,
          },
        })
      : Promise.resolve([]),
    prisma.booking.findMany({
      where: {
        scheduledDate: {
          gte: requestDate,
          lt: nextDate,
        },
        status: {
          in: ["PENDING", "CONFIRMED", "IN_PROGRESS"],
        },
      },
      include: {
        service: {
          select: { durationMinutes: true },
        },
        addOns: {
          include: {
            addOn: {
              select: { duration: true },
            },
          },
        },
      },
    }),
  ]);

  if (!rule || blockedDate) {
    return { date: input.date, slots: [] };
  }

  const requestedDuration = service ? getBookingDurationMinutes(service, addOns) : 60;

  const slots = generateTimeSlots(rule.startTime, rule.endTime)
    .filter((slot) =>
      bookings.every(
        (booking) => !slotOverlapsBooking(requestDate, slot, requestedDuration, booking)
      )
    )
    .filter((slot) => {
      const slotDate = new Date(requestDate);
      const [time, meridiem] = slot.split(" ");
      const [rawHours, minutes] = time.split(":").map(Number);
      const hours =
        meridiem === "PM" && rawHours !== 12
          ? rawHours + 12
          : meridiem === "AM" && rawHours === 12
            ? 0
            : rawHours;

      slotDate.setUTCHours(hours, minutes, 0, 0);
      return slotDate > new Date();
    })
    .map((time) => ({ time, available: true }));

  return {
    date: input.date,
    slots,
  };
}
