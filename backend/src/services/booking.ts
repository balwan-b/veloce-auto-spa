import { Prisma } from "@prisma/client";
import type { BookingStatus } from "@prisma/client";
import { VEHICLE_MULTIPLIERS } from "@veloce/shared";

import { prisma } from "../db";
import { AppError } from "../middleware/errorHandler";
import { syncCurrentUser } from "./user";
import {
  getBookingDurationMinutes,
  parseMeridiemTime,
  slotOverlapsBooking,
} from "./availability";
import { stripe } from "./stripe";

const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
];

export const createBookingSchemaShape = {
  serviceId: true,
} as const;

export function serializeBooking(
  booking: Prisma.BookingGetPayload<{
    include: {
      service: true;
      addOns: { include: { addOn: true } };
    };
  }> & {
    user?: {
      id: string;
      clerkId: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      phone: string | null;
      role: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }
) {
  return {
    ...booking,
    scheduledDate: booking.scheduledDate.toISOString(),
    paidAt: booking.paidAt?.toISOString() ?? null,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    addOns: booking.addOns.map((item) => ({
      ...item.addOn,
      price: item.price,
    })),
  };
}

export async function assertBookingSlotAvailable(
  tx: Prisma.TransactionClient,
  body: {
    scheduledDate: string;
    timeSlot: string;
  },
  service: {
    durationMinutes: number;
  },
  addOns: Array<{
    duration: number;
  }>
) {
  const requestDate = new Date(body.scheduledDate);

  if (Number.isNaN(requestDate.getTime())) {
    throw new AppError("INVALID_DATE", 400, "Invalid booking date");
  }

  requestDate.setUTCHours(0, 0, 0, 0);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (requestDate < today) {
    throw new AppError("PAST_DATE", 400, "Cannot book for past dates");
  }

  const requestedSlotStart = parseMeridiemTime(requestDate, body.timeSlot);
  if (requestedSlotStart <= new Date()) {
    throw new AppError(
      "PAST_TIME_SLOT",
      400,
      "Selected time slot is no longer available"
    );
  }

  const dayOfWeek = requestDate.getUTCDay();
  const nextDate = new Date(requestDate.getTime() + 24 * 60 * 60 * 1000);
  const [rule, blockedDate, bookings] = await Promise.all([
    tx.availabilityRule.findFirst({
      where: {
        dayOfWeek,
        isBlocked: false,
        blockedDate: null,
      },
    }),
    tx.availabilityRule.findFirst({
      where: {
        isBlocked: true,
        blockedDate: {
          gte: requestDate,
          lt: nextDate,
        },
      },
    }),
    tx.booking.findMany({
      where: {
        scheduledDate: {
          gte: requestDate,
          lt: nextDate,
        },
        status: {
          in: ACTIVE_BOOKING_STATUSES,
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
    throw new AppError("TIME_SLOT_UNAVAILABLE", 409, "Selected date is not available");
  }

  const [startHours, startMinutes] = rule.startTime.split(":").map(Number);
  const [endHours, endMinutes] = rule.endTime.split(":").map(Number);
  const ruleStart = new Date(requestDate);
  const ruleEnd = new Date(requestDate);
  ruleStart.setUTCHours(startHours, startMinutes, 0, 0);
  ruleEnd.setUTCHours(endHours, endMinutes, 0, 0);

  const requestedDuration = getBookingDurationMinutes(service, addOns);
  const requestedSlotEnd = new Date(
    requestedSlotStart.getTime() + requestedDuration * 60 * 1000
  );

  if (requestedSlotStart < ruleStart || requestedSlotEnd > ruleEnd) {
    throw new AppError(
      "TIME_SLOT_UNAVAILABLE",
      409,
      "Selected time slot is outside business hours"
    );
  }

  const overlapsExistingBooking = bookings.some((booking) =>
    slotOverlapsBooking(requestDate, body.timeSlot, requestedDuration, booking)
  );

  if (overlapsExistingBooking) {
    throw new AppError(
      "TIME_SLOT_UNAVAILABLE",
      409,
      "Selected time slot just became unavailable"
    );
  }
}

export async function createBookingWithCheckout(
  clerkUserId: string,
  body: {
    serviceId: string;
    vehicleType: "COUPE" | "SEDAN" | "SUV" | "TRUCK";
    scheduledDate: string;
    timeSlot: string;
    address: string;
    lat?: number;
    lng?: number;
    notes?: string;
    addOnIds: string[];
    email: string;
    name: string;
    phone: string;
  }
) {
  const bookingResult = await prisma.$transaction(
    async (tx) => {
      const [service, addOns, user] = await Promise.all([
        tx.service.findUnique({
          where: { id: body.serviceId },
        }),
        body.addOnIds.length
          ? tx.addOn.findMany({
              where: {
                id: { in: body.addOnIds },
                isActive: true,
              },
            })
          : Promise.resolve([]),
        syncCurrentUser(tx, clerkUserId, {
          email: body.email,
          name: body.name,
          phone: body.phone,
        }),
      ]);

      if (!service || !service.isActive) {
        throw new AppError("SERVICE_NOT_FOUND", 404, "Service not found");
      }

      const uniqueAddOnIds = new Set(body.addOnIds);
      if (addOns.length !== uniqueAddOnIds.size) {
        throw new AppError("ADD_ON_NOT_FOUND", 400, "One or more add-ons are invalid");
      }

      await assertBookingSlotAvailable(tx, body, service, addOns);

      const multiplier = VEHICLE_MULTIPLIERS[body.vehicleType].multiplier;
      const basePrice = Math.round(service.basePrice * multiplier);
      const addOnsTotal = addOns.reduce((sum, addOn) => sum + addOn.price, 0);
      const subtotal = basePrice + addOnsTotal;
      const taxAmount = Math.round(subtotal * 0.08);
      const totalPrice = subtotal + taxAmount;

      const booking = await tx.booking.create({
        data: {
          userId: user.id,
          serviceId: service.id,
          vehicleType: body.vehicleType,
          scheduledDate: new Date(body.scheduledDate),
          timeSlot: body.timeSlot,
          address: body.address,
          lat: body.lat,
          lng: body.lng,
          notes: body.notes,
          basePrice,
          vehicleMultiplier: multiplier,
          addOnsTotal,
          taxAmount,
          totalPrice,
          addOns: {
            create: addOns.map((addOn) => ({
              addOnId: addOn.id,
              price: addOn.price,
            })),
          },
        },
        include: {
          service: true,
          addOns: {
            include: { addOn: true },
          },
        },
      });

      return {
        booking,
        user,
        service,
        addOns,
        basePrice,
        taxAmount,
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: bookingResult.user.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: bookingResult.service.name,
            description: `${body.vehicleType} mobile detail`,
          },
          unit_amount: bookingResult.basePrice,
        },
        quantity: 1,
      },
      ...bookingResult.addOns.map((addOn) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: addOn.name,
            description: addOn.description ?? undefined,
          },
          unit_amount: addOn.price,
        },
        quantity: 1,
      })),
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Tax",
            description: "Estimated sales tax",
          },
          unit_amount: bookingResult.taxAmount,
        },
        quantity: 1,
      },
    ],
    success_url: `${process.env.FRONTEND_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/booking/cancelled?booking_id=${bookingResult.booking.id}`,
    metadata: {
      bookingId: bookingResult.booking.id,
      clerkUserId,
    },
  });

  const updated = await prisma.booking.update({
    where: { id: bookingResult.booking.id },
    data: {
      stripeSessionId: session.id,
    },
    include: {
      service: true,
      addOns: {
        include: { addOn: true },
      },
    },
  });

  return {
    booking: serializeBooking(updated),
    checkoutUrl: session.url,
  };
}

export async function getBookingBySessionId(
  sessionId: string,
  clerkUserId: string,
  isAdmin: boolean
) {
  const booking = await prisma.booking.findUnique({
    where: { stripeSessionId: sessionId },
    include: {
      service: true,
      addOns: { include: { addOn: true } },
      user: true,
    },
  });

  if (!booking) {
    throw new AppError("BOOKING_NOT_FOUND", 404, "Booking not found");
  }

  if (booking.user.clerkId !== clerkUserId && !isAdmin) {
    throw new AppError("FORBIDDEN", 403, "Unauthorized");
  }

  return serializeBooking(booking);
}

export async function listBookingsForClerkUser(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId: clerkUserId },
  });

  if (!user) {
    return [];
  }

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    include: {
      service: true,
      addOns: {
        include: { addOn: true },
      },
    },
    orderBy: { scheduledDate: "desc" },
  });

  return bookings.map((booking) => serializeBooking(booking));
}

export async function getBookingById(
  id: string,
  clerkUserId: string,
  isAdmin: boolean
) {
  const user = await prisma.user.findUnique({
    where: { clerkId: clerkUserId },
  });

  if (!user && !isAdmin) {
    throw new AppError("USER_NOT_FOUND", 404, "User not found");
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      service: true,
      addOns: {
        include: { addOn: true },
      },
    },
  });

  if (!booking) {
    throw new AppError("BOOKING_NOT_FOUND", 404, "Booking not found");
  }

  if (!isAdmin && booking.userId !== user?.id) {
    throw new AppError("FORBIDDEN", 403, "Unauthorized");
  }

  return serializeBooking(booking);
}

export async function cancelBooking(
  id: string,
  clerkUserId: string,
  isAdmin: boolean
) {
  const user = await prisma.user.findUnique({
    where: { clerkId: clerkUserId },
  });

  if (!user && !isAdmin) {
    throw new AppError("USER_NOT_FOUND", 404, "User not found");
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
  });

  if (!booking) {
    throw new AppError("BOOKING_NOT_FOUND", 404, "Booking not found");
  }

  if (!isAdmin && booking.userId !== user?.id) {
    throw new AppError("FORBIDDEN", 403, "Unauthorized");
  }

  if ((["CANCELLED", "COMPLETED"] as BookingStatus[]).includes(booking.status)) {
    throw new AppError(
      "INVALID_STATUS",
      400,
      "Cannot cancel completed or already cancelled booking"
    );
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status: "CANCELLED" },
    include: {
      service: true,
      addOns: {
        include: { addOn: true },
      },
    },
  });

  return serializeBooking(updated);
}
