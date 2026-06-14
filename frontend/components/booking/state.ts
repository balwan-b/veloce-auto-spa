import { VehicleType } from "@veloce/shared"

import type { BookingSelection, BookingState, BookingStep } from "./types"

export const BOOKING_STORAGE_KEY = "veloce-booking-progress"

export const BOOKING_STEPS = [
  "Service",
  "Vehicle",
  "Add-ons",
  "Schedule",
  "Checkout",
] as const

export const INITIAL_BOOKING_SELECTION: BookingSelection = {
  serviceId: "",
  vehicleType: VehicleType.SEDAN,
  addOnIds: [],
  date: "",
  timeSlot: "",
  address: "",
  notes: "",
  phone: "",
}

export const INITIAL_BOOKING_STATE: BookingState = {
  step: 0,
  selection: INITIAL_BOOKING_SELECTION,
}

type BookingAction =
  | { type: "hydrate"; payload: BookingState }
  | { type: "setStep"; payload: BookingStep }
  | { type: "selectService"; payload: { serviceId: string } }
  | { type: "setVehicle"; payload: { vehicleType: BookingSelection["vehicleType"] } }
  | { type: "toggleAddOn"; payload: { addOnId: string } }
  | { type: "setDate"; payload: { date: string } }
  | { type: "setTimeSlot"; payload: { timeSlot: string } }
  | { type: "setContact"; payload: { phone?: string; address?: string; notes?: string } }
  | { type: "reset" }

export function bookingReducer(
  state: BookingState,
  action: BookingAction
): BookingState {
  switch (action.type) {
    case "hydrate":
      return normalizeBookingState(action.payload)
    case "setStep":
      return { ...state, step: action.payload }
    case "selectService":
      return {
        step: state.step,
        selection: {
          ...state.selection,
          serviceId: action.payload.serviceId,
          addOnIds: [],
          date: "",
          timeSlot: "",
        },
      }
    case "setVehicle":
      return {
        ...state,
        selection: {
          ...state.selection,
          vehicleType: action.payload.vehicleType,
        },
      }
    case "toggleAddOn": {
      const addOnIds = state.selection.addOnIds.includes(action.payload.addOnId)
        ? state.selection.addOnIds.filter((id) => id !== action.payload.addOnId)
        : [...state.selection.addOnIds, action.payload.addOnId]

      return {
        ...state,
        selection: {
          ...state.selection,
          addOnIds,
          timeSlot: "",
        },
      }
    }
    case "setDate":
      return {
        ...state,
        selection: {
          ...state.selection,
          date: action.payload.date,
          timeSlot: "",
        },
      }
    case "setTimeSlot":
      return {
        ...state,
        selection: {
          ...state.selection,
          timeSlot: action.payload.timeSlot,
        },
      }
    case "setContact":
      return {
        ...state,
        selection: {
          ...state.selection,
          phone: action.payload.phone ?? state.selection.phone,
          address: action.payload.address ?? state.selection.address,
          notes: action.payload.notes ?? state.selection.notes,
        },
      }
    case "reset":
      return INITIAL_BOOKING_STATE
    default:
      return state
  }
}

export function canAccessStep(step: BookingStep, selection: BookingSelection) {
  if (step === 0) return true
  if (step === 1) return Boolean(selection.serviceId)
  if (step === 2) return Boolean(selection.serviceId)
  if (step === 3) return Boolean(selection.serviceId)
  if (step === 4) {
    return Boolean(selection.serviceId && selection.date && selection.timeSlot)
  }
  return false
}

export function getPreviousStep(step: BookingStep): BookingStep {
  return Math.max(0, step - 1) as BookingStep
}

export function normalizeBookingState(input: unknown): BookingState {
  if (!input || typeof input !== "object") {
    return INITIAL_BOOKING_STATE
  }

  const candidate = input as Partial<BookingState>
  const selection = candidate.selection as Partial<BookingSelection> | undefined
  const step = typeof candidate.step === "number" ? candidate.step : 0

  return {
    step: Math.min(Math.max(step, 0), 4) as BookingStep,
    selection: {
      ...INITIAL_BOOKING_SELECTION,
      ...selection,
      vehicleType:
        selection?.vehicleType &&
        Object.values(VehicleType).includes(selection.vehicleType)
          ? selection.vehicleType
          : INITIAL_BOOKING_SELECTION.vehicleType,
      addOnIds: Array.isArray(selection?.addOnIds)
        ? selection.addOnIds.filter((id): id is string => typeof id === "string")
        : [],
    },
  }
}
