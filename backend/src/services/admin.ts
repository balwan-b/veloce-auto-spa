import type { BookingStatus, Prisma } from "@prisma/client";
import { BookingStatus as SharedBookingStatus } from "@veloce/shared";

import { prisma } from "../db";
import { AppError } from "../middleware/errorHandler";

const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  SharedBookingStatus.PENDING,
  SharedBookingStatus.CONFIRMED,
  SharedBookingStatus.IN_PROGRESS,
];

const ALLOWED_STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export interface AdminBookingsFilters {
  status?: BookingStatus;
  search?: string;
  date?: string;
  page: number;
  limit: number;
}

export interface AdminClientsFilters {
  search?: string;
  page: number;
  limit: number;
}

export function assertStatusTransition(
  currentStatus: BookingStatus,
  nextStatus: BookingStatus
) {
  if (currentStatus === nextStatus) {
    return;
  }

  if (!ALLOWED_STATUS_TRANSITIONS[currentStatus].includes(nextStatus)) {
    throw new AppError(
      "INVALID_STATUS_TRANSITION",
      400,
      `Cannot change booking status from ${currentStatus} to ${nextStatus}`
    );
  }
}

function buildAdminBookingsWhere(filters: AdminBookingsFilters): Prisma.BookingWhereInput {
  const where: Prisma.BookingWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.date) {
    const start = new Date(`${filters.date}T00:00:00.000Z`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    where.scheduledDate = { gte: start, lt: end };
  }

  if (filters.search) {
    where.OR = [
      { address: { contains: filters.search, mode: "insensitive" } },
      { user: { email: { contains: filters.search, mode: "insensitive" } } },
      { service: { name: { contains: filters.search, mode: "insensitive" } } },
    ];
  }

  return where;
}

function serializeAdminBooking<T extends {
  scheduledDate: Date;
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}>(booking: T) {
  return {
    ...booking,
    scheduledDate: booking.scheduledDate.toISOString(),
    paidAt: booking.paidAt?.toISOString() ?? null,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  };
}

function serializeAvailabilityBlock<T extends {
  blockedDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  reason: string | null;
  id: string;
}>(rule: T) {
  return {
    id: rule.id,
    blockedDate: rule.blockedDate?.toISOString() ?? new Date(0).toISOString(),
    reason: rule.reason,
    createdAt: rule.createdAt.toISOString(),
    updatedAt: rule.updatedAt.toISOString(),
  };
}

export async function listAdminBookings(filters: AdminBookingsFilters) {
  const where = buildAdminBookingsWhere(filters);
  const skip = (filters.page - 1) * filters.limit;

  const [items, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        user: true,
        service: true,
        addOns: {
          include: { addOn: true },
        },
      },
      orderBy: [{ scheduledDate: "desc" }, { createdAt: "desc" }],
      skip,
      take: filters.limit,
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    items: items.map(serializeAdminBooking),
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: Math.max(1, Math.ceil(total / filters.limit)),
  };
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  const booking = await prisma.booking.findUnique({
    where: { id },
  });

  if (!booking) {
    throw new AppError("BOOKING_NOT_FOUND", 404, "Booking not found");
  }

  assertStatusTransition(booking.status, status);

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status,
      paidAt: status === "CONFIRMED" && !booking.paidAt ? new Date() : booking.paidAt,
    },
    include: {
      user: true,
      service: true,
      addOns: { include: { addOn: true } },
    },
  });

  return serializeAdminBooking(updated);
}

export async function getAdminAnalytics() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const nextHour = new Date(Date.now() + 60 * 60 * 1000);

  const [todayBookings, pendingBookings, upcomingBookings] = await Promise.all([
    prisma.booking.findMany({
      where: {
        scheduledDate: { gte: today, lt: tomorrow },
        status: { not: "CANCELLED" },
      },
    }),
    prisma.booking.count({
      where: { status: "PENDING" },
    }),
    prisma.booking.count({
      where: {
        scheduledDate: { gte: new Date() },
        status: { in: ACTIVE_BOOKING_STATUSES },
      },
    }),
  ]);

  const todayRevenue = todayBookings.reduce(
    (sum, booking) => sum + (booking.paidAt ? booking.totalPrice : 0),
    0
  );

  const nextHourBookings = todayBookings.filter((booking) => {
    return booking.scheduledDate >= new Date() && booking.scheduledDate <= nextHour;
  }).length;

  return {
    todayRevenue,
    todayRevenueChange: 0,
    upcomingBookings,
    nextHourBookings,
    pendingBookings,
  };
}

export async function listAdminClients(filters: AdminClientsFilters) {
  const skip = (filters.page - 1) * filters.limit;
  const where: Prisma.UserWhereInput = {
    bookings: {
      some: {},
    },
  };

  if (filters.search) {
    where.OR = [
      { email: { contains: filters.search, mode: "insensitive" } },
      { firstName: { contains: filters.search, mode: "insensitive" } },
      { lastName: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        bookings: {
          select: {
            status: true,
            totalPrice: true,
            paidAt: true,
            scheduledDate: true,
          },
          orderBy: [{ scheduledDate: "desc" }],
        },
      },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: filters.limit,
    }),
    prisma.user.count({ where }),
  ]);

  const items = users.map((user) => {
    const totalBookings = user.bookings.length;
    const activeBookings = user.bookings.filter((booking) =>
      ACTIVE_BOOKING_STATUSES.includes(booking.status)
    ).length;
    const completedBookings = user.bookings.filter(
      (booking) => booking.status === "COMPLETED"
    ).length;
    const cancelledBookings = user.bookings.filter(
      (booking) => booking.status === "CANCELLED"
    ).length;
    const totalSpent = user.bookings.reduce(
      (sum, booking) => sum + (booking.paidAt ? booking.totalPrice : 0),
      0
    );

    return {
      id: user.id,
      clerkId: user.clerkId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalSpent,
      lastBookingAt: user.bookings[0]?.scheduledDate.toISOString() ?? null,
    };
  });

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: Math.max(1, Math.ceil(total / filters.limit)),
  };
}

export async function listAvailabilityBlocks() {
  const blocks = await prisma.availabilityRule.findMany({
    where: {
      isBlocked: true,
      blockedDate: {
        gte: new Date(new Date().setUTCHours(0, 0, 0, 0)),
      },
    },
    orderBy: [{ blockedDate: "asc" }],
  });

  return blocks.map(serializeAvailabilityBlock);
}

export async function blockAvailabilityDate(blockedDate: string, reason?: string) {
  const dayStart = new Date(blockedDate);

  if (Number.isNaN(dayStart.getTime())) {
    throw new AppError("INVALID_DATE", 400, "Blocked date is invalid");
  }

  dayStart.setUTCHours(0, 0, 0, 0);
  const nextDate = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  const existingBlock = await prisma.availabilityRule.findFirst({
    where: {
      isBlocked: true,
      blockedDate: {
        gte: dayStart,
        lt: nextDate,
      },
    },
  });

  if (existingBlock) {
    throw new AppError(
      "DATE_ALREADY_BLOCKED",
      409,
      "This date is already blocked on the schedule"
    );
  }

  const created = await prisma.availabilityRule.create({
    data: {
      dayOfWeek: dayStart.getUTCDay(),
      startTime: "00:00",
      endTime: "23:59",
      isBlocked: true,
      blockedDate: dayStart,
      reason,
    },
  });

  return serializeAvailabilityBlock(created);
}

export async function unblockAvailabilityDate(id: string) {
  const deleted = await prisma.availabilityRule.delete({
    where: { id },
  });

  return serializeAvailabilityBlock(deleted);
}
