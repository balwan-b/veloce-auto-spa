import { afterEach, describe, expect, it } from "vitest";

import { resolveRoleFromEmail } from "./user";

const originalAdminEmails = process.env.CLERK_ADMIN_EMAILS;

afterEach(() => {
  process.env.CLERK_ADMIN_EMAILS = originalAdminEmails;
});

describe("resolveRoleFromEmail", () => {
  it("preserves an existing role assignment", () => {
    process.env.CLERK_ADMIN_EMAILS = "";

    expect(resolveRoleFromEmail("customer@example.com", "ADMIN")).toBe("ADMIN");
  });

  it("upgrades configured admin emails automatically", () => {
    process.env.CLERK_ADMIN_EMAILS = "admin@example.com,owner@example.com";

    expect(resolveRoleFromEmail("admin@example.com")).toBe("ADMIN");
    expect(resolveRoleFromEmail("customer@example.com")).toBe("CUSTOMER");
  });

  it("matches admin emails case-insensitively", () => {
    process.env.CLERK_ADMIN_EMAILS = "Owner@Example.com";

    expect(resolveRoleFromEmail("owner@example.com")).toBe("ADMIN");
  });
});
