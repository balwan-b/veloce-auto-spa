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
  let clerkUser;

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

  const existingByClerkId = await db.user.findUnique({
    where: { clerkId: clerkUserId },
  });

  if (existingByClerkId) {
    return db.user.update({
      where: { id: existingByClerkId.id },
      data: {
        email: normalizedEmail,
        firstName,
        lastName,
        phone,
      },
    });
  }

  const existingByEmail = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingByEmail) {
    return db.user.update({
      where: { id: existingByEmail.id },
      data: {
        clerkId: clerkUserId,
        email: normalizedEmail,
        firstName,
        lastName,
        phone,
      },
    });
  }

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
