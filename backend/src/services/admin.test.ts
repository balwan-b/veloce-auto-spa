import { describe, expect, it } from "vitest";

import { AppError } from "../middleware/errorHandler";
import { assertStatusTransition } from "./admin";

describe("admin booking transitions", () => {
  it("allows valid lifecycle transitions", () => {
    expect(() => assertStatusTransition("PENDING", "CONFIRMED")).not.toThrow();
    expect(() => assertStatusTransition("CONFIRMED", "IN_PROGRESS")).not.toThrow();
    expect(() => assertStatusTransition("IN_PROGRESS", "COMPLETED")).not.toThrow();
  });

  it("allows idempotent status updates", () => {
    expect(() => assertStatusTransition("CONFIRMED", "CONFIRMED")).not.toThrow();
  });

  it("rejects invalid lifecycle transitions", () => {
    expect(() => assertStatusTransition("PENDING", "COMPLETED")).toThrow(AppError);
    expect(() => assertStatusTransition("COMPLETED", "PENDING")).toThrow(
      "Cannot change booking status from COMPLETED to PENDING"
    );
  });
});
