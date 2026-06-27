import type { Prisma, PrismaClient, Role } from "@prisma/client";
import { Role as SharedRole } from "@veloce/shared";
import type { UserDTO } from "@veloce/shared";
import { clerkClient } from "@clerk/express";

import { AppError } from "../middleware/errorHandler";

type UserStore = Pick<PrismaClient, "user"> | Pick<Prisma.TransactionClient, "user">;

interface SyncUserFallback {
  email?: string;
  name?: string;
  phone?: string;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getAdminEmailSet() {
  return new Set(
    (process.env.CLERK_ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

function splitName(name?: string) {
  if (!name?.trim()) {
    return {
      firstName: null,
      lastName: null,
    };
  }

  const [firstName, ...rest] = name.trim().split(/\s+/);

  return {
    firstName: firstName || null,
    lastName: rest.length ? rest.join(" ") : null,
  };
}

function normalizeProfile(fallback: SyncUserFallback) {
  const normalizedEmail = fallback.email ? normalizeEmail(fallback.email) : null;
  const fallbackName = splitName(fallback.name);

  return {
    email: normalizedEmail,
    firstName: fallbackName.firstName,
    lastName: fallbackName.lastName,
    phone: fallback.phone ?? null,
  };
}

export function serializeUser(user: {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: Role;
}) {
  const dto: UserDTO = {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role === "ADMIN" ? SharedRole.ADMIN : SharedRole.CUSTOMER,
  };

  return dto;
}

export async function syncCurrentUser(
  db: UserStore,
  clerkUserId: string,
  fallback: SyncUserFallback = {}
) {
  const existingByClerkId = await db.user.findUnique({
    where: { clerkId: clerkUserId },
  });

  if (existingByClerkId) {
    const normalizedFallback = normalizeProfile(fallback);
    const nextEmail = normalizedFallback.email ?? existingByClerkId.email;
    const nextFirstName = normalizedFallback.firstName ?? existingByClerkId.firstName;
    const nextLastName = normalizedFallback.lastName ?? existingByClerkId.lastName;
    const nextPhone = normalizedFallback.phone ?? existingByClerkId.phone;

    if (
      nextEmail === existingByClerkId.email &&
      nextFirstName === existingByClerkId.firstName &&
      nextLastName === existingByClerkId.lastName &&
      nextPhone === existingByClerkId.phone
    ) {
      return existingByClerkId;
    }

    return db.user.update({
      where: { id: existingByClerkId.id },
      data: {
        email: nextEmail,
        firstName: nextFirstName,
        lastName: nextLastName,
        phone: nextPhone,
      },
    });
  }

  const normalizedFallback = normalizeProfile(fallback);
  const existingByEmail =
    normalizedFallback.email
      ? await db.user.findUnique({
          where: { email: normalizedFallback.email },
        })
      : null;

  if (existingByEmail) {
    return db.user.update({
      where: { id: existingByEmail.id },
      data: {
        clerkId: clerkUserId,
        email: normalizedFallback.email ?? existingByEmail.email,
        firstName: normalizedFallback.firstName ?? existingByEmail.firstName,
        lastName: normalizedFallback.lastName ?? existingByEmail.lastName,
        phone: normalizedFallback.phone ?? existingByEmail.phone,
      },
    });
  }

  let clerkUser: Awaited<ReturnType<typeof clerkClient.users.getUser>>;

  try {
    clerkUser = await clerkClient.users.getUser(clerkUserId);
  } catch {
    throw new AppError(
      "CLERK_USER_LOOKUP_FAILED",
      502,
      "Authenticated user could not be loaded from Clerk"
    );
  }

  const primaryEmail =
    clerkUser.emailAddresses.find(
      (address) => address.id === clerkUser.primaryEmailAddressId
    )?.emailAddress ?? fallback.email;

  if (!primaryEmail) {
    throw new AppError("EMAIL_REQUIRED", 400, "Authenticated user is missing an email");
  }

  const normalizedEmail = normalizeEmail(primaryEmail);
  const fallbackName = splitName(fallback.name);
  const firstName = clerkUser.firstName ?? fallbackName.firstName;
  const lastName = clerkUser.lastName ?? fallbackName.lastName;
  const phone = clerkUser.phoneNumbers[0]?.phoneNumber ?? fallback.phone ?? null;

  const role = resolveRoleFromEmail(normalizedEmail);

  return db.user.create({
    data: {
      clerkId: clerkUserId,
      email: normalizedEmail,
      firstName,
      lastName,
      phone,
      role,
    },
  });
}

export function resolveRoleFromEmail(
  email: string,
  existingRole?: Role
) {
  if (existingRole) {
    return existingRole;
  }

  return getAdminEmailSet().has(normalizeEmail(email)) ? "ADMIN" : "CUSTOMER";
}
