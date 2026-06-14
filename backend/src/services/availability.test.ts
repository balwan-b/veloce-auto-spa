import { describe, expect, it } from "vitest";

import {
  generateTimeSlots,
  getBookingDurationMinutes,
  parseMeridiemTime,
  slotOverlapsBooking,
} from "./availability";

describe("availability service", () => {
  it("generates half-hour slots within the provided window", () => {
    expect(generateTimeSlots("08:00", "10:00")).toEqual([
      "8:00 AM",
      "8:30 AM",
      "9:00 AM",
      "9:30 AM",
    ]);
  });

  it("includes add-on time and buffer in booking duration", () => {
    expect(
      getBookingDurationMinutes(
        { durationMinutes: 90 },
        [{ duration: 15 }, { duration: 30 }]
      )
    ).toBe(165);
  });

  it("detects overlapping bookings", () => {
    const date = new Date("2026-06-20T00:00:00.000Z");

    const overlaps = slotOverlapsBooking(date, "10:00 AM", 120, {
      scheduledDate: date,
      timeSlot: "11:00 AM",
      service: { durationMinutes: 60 },
      addOns: [{ addOn: { duration: 0 } }],
    });

    expect(overlaps).toBe(true);
  });

  it("parses meridiem times correctly", () => {
    const date = new Date("2026-06-20T00:00:00.000Z");
    const noon = parseMeridiemTime(date, "12:00 PM");
    const midnight = parseMeridiemTime(date, "12:00 AM");

    expect(noon.getUTCHours()).toBe(12);
    expect(midnight.getUTCHours()).toBe(0);
  });
});
