// ============================================================
// Veloce Auto Spa — Shared Types
// Types shared between frontend and backend
// ============================================================

// ---- Enums ----

export enum Role {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum VehicleType {
  COUPE = 'COUPE',
  SEDAN = 'SEDAN',
  SUV = 'SUV',
  TRUCK = 'TRUCK',
}

// ---- Vehicle Multipliers ----

export const VEHICLE_MULTIPLIERS: Record<VehicleType, { label: string; multiplier: number; icon: string }> = {
  [VehicleType.COUPE]: { label: 'Coupe', multiplier: 1.0, icon: '🚗' },
  [VehicleType.SEDAN]: { label: 'Sedan', multiplier: 1.1, icon: '🚘' },
  [VehicleType.SUV]: { label: 'SUV', multiplier: 1.3, icon: '🚙' },
  [VehicleType.TRUCK]: { label: 'Truck', multiplier: 1.5, icon: '🚚' },
}

// ---- API Response Types ----

export interface ApiSuccessResponse<T> {
  success: true
  data: T
}

export interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse

// ---- Service Types ----

export interface ServiceDTO {
  id: string
  name: string
  slug: string
  description: string
  basePrice: number // in cents
  durationMinutes: number
  features: string[]
  isPopular: boolean
}

export interface AddOnDTO {
  id: string
  name: string
  slug: string
  description: string | null
  price: number // in cents
  duration: number // extra minutes
}

// ---- Booking Types ----

export interface CreateBookingInput {
  serviceId: string
  vehicleType: VehicleType
  addOnIds: string[]
  scheduledDate: string // ISO date string
  timeSlot: string
  address: string
  lat?: number
  lng?: number
  name: string
  phone: string
  email: string
  notes?: string
}

export interface BookingDTO {
  id: string
  userId: string
  service: ServiceDTO
  vehicleType: VehicleType
  status: BookingStatus
  scheduledDate: string
  timeSlot: string
  address: string
  basePrice: number
  vehicleMultiplier: number
  addOnsTotal: number
  taxAmount: number
  totalPrice: number
  notes: string | null
  stripeSessionId: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
  addOns: AddOnDTO[]
  user?: UserDTO
}

export interface CreateBookingResponse {
  booking: BookingDTO
  checkoutUrl: string | null
}

export interface BookingListItem {
  id: string
  service: { name: string }
  vehicleType: VehicleType
  status: BookingStatus
  scheduledDate: string
  timeSlot: string
  address: string
  totalPrice: number
  createdAt: string
  user?: { firstName: string | null; lastName: string | null; email: string }
}

// ---- User Types ----

export interface UserDTO {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  phone: string | null
  role: Role
}

// ---- Availability Types ----

export interface AvailabilitySlot {
  time: string
  available: boolean
}

export interface AvailabilityResponse {
  date: string
  slots: AvailabilitySlot[]
}

export interface ServiceDetailsDTO extends ServiceDTO {
  pricingMatrix: Array<{
    vehicleType: string
    price: number
  }>
  addOns: AddOnDTO[]
}

// ---- Admin Analytics ----

export interface AdminAnalytics {
  todayRevenue: number // in cents
  todayRevenueChange: number // percentage
  upcomingBookings: number
  nextHourBookings: number
  pendingBookings: number
}

export interface AdminBookingFilters {
  status?: BookingStatus
  search?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export interface AdminClientSummary {
  id: string
  clerkId: string
  email: string
  firstName: string | null
  lastName: string | null
  phone: string | null
  role: Role
  totalBookings: number
  activeBookings: number
  completedBookings: number
  cancelledBookings: number
  totalSpent: number
  lastBookingAt: string | null
}

export interface AvailabilityBlockDTO {
  id: string
  blockedDate: string
  reason: string | null
  createdAt: string
  updatedAt: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
