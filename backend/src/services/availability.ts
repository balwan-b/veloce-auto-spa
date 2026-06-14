import type { AddOn, Booking, Service } from "@prisma/client";

const SLOT_INTERVAL_MINUTES = 30;
const BUFFER_MINUTES = 30;

function parseClock(date: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const value = new Date(date);
  value.setUTCHours(hours, minutes, 0, 0);
  return value;
}

export function generateTimeSlots(startTime: string, endTime: string) {
  const slots: string[] = [];
  const anchor = new Date(Date.UTC(2000, 0, 1));
  let cursor = parseClock(anchor, startTime);
  const end = parseClock(anchor, endTime);

  while (cursor < end) {
    const hours = cursor.getUTCHours();
    const minutes = cursor.getUTCMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    slots.push(`${displayHour}:${minutes.toString().padStart(2, "0")} ${ampm}`);
    cursor = new Date(cursor.getTime() + SLOT_INTERVAL_MINUTES * 60 * 1000);
  }

  return slots;
}

export function getBookingDurationMinutes(
  service: Pick<Service, "durationMinutes">,
  addOns: Array<Pick<AddOn, "duration">>
) {
  const addOnDuration = addOns.reduce((sum, addOn) => sum + addOn.duration, 0);
  return service.durationMinutes + addOnDuration + BUFFER_MINUTES;
}

export function slotOverlapsBooking(
  date: Date,
  slot: string,
  durationMinutes: number,
  booking: Pick<Booking, "scheduledDate" | "timeSlot"> & {
    service: Pick<Service, "durationMinutes">;
    addOns: Array<{ addOn: Pick<AddOn, "duration"> }>;
  }
) {
  const slotStart = parseMeridiemTime(date, slot);
  const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60 * 1000);

  const bookingStart = parseMeridiemTime(date, booking.timeSlot);
  const bookingDuration = getBookingDurationMinutes(
    booking.service,
    booking.addOns.map((item) => item.addOn)
  );
  const bookingEnd = new Date(
    bookingStart.getTime() + bookingDuration * 60 * 1000
  );

  return slotStart < bookingEnd && bookingStart < slotEnd;
}

export function parseMeridiemTime(date: Date, slot: string) {
  const [time, period] = slot.split(" ");
  const [rawHours, minutes] = time.split(":").map(Number);
  const normalizedHours =
    period === "PM" && rawHours !== 12
      ? rawHours + 12
      : period === "AM" && rawHours === 12
        ? 0
        : rawHours;

  const result = new Date(date);
  result.setUTCHours(normalizedHours, minutes, 0, 0);
  return result;
}
