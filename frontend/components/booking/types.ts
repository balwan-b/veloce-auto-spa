import type { AddOnDTO, ServiceDTO } from "@veloce/shared"
import type { VehicleType } from "@veloce/shared"

export type BookingStep = 0 | 1 | 2 | 3 | 4

export interface BookingSelection {
  serviceId: string
  vehicleType: VehicleType
  addOnIds: string[]
  date: string
  timeSlot: string
  address: string
  notes: string
  phone: string
}

export interface BookingPricing {
  base: number
  addOnTotal: number
  tax: number
  total: number
}

export interface BookingState {
  step: BookingStep
  selection: BookingSelection
}

export interface BookingVehicleOption {
  type: VehicleType
  label: string
  multiplier: number
  icon: string
}

export interface BookingSummaryData {
  selectedService: ServiceDTO | null
  selectedVehicle: BookingVehicleOption
  selectedAddOns: AddOnDTO[]
  pricing: BookingPricing
  selection: BookingSelection
}
