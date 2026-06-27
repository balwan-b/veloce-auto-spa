"use client"

import { useCallback, useEffect, useMemo, useReducer, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { useUser } from "@clerk/nextjs"
import type {
  AddOnDTO,
  AvailabilityResponse,
  CreateBookingInput,
  CreateBookingResponse,
  ServiceDTO,
  VehicleType,
} from "@veloce/shared"
import { VEHICLE_MULTIPLIERS } from "@veloce/shared"

import { useApi } from "@/lib/api"
import { AddOnsStep } from "./AddOnsStep"
import { BookingStepHeader } from "./BookingStepHeader"
import { BookingSummary } from "./BookingSummary"
import { CheckoutStep } from "./CheckoutStep"
import {
  BOOKING_STORAGE_KEY,
  bookingReducer,
  canAccessStep,
  getPreviousStep,
  INITIAL_BOOKING_STATE,
  normalizeBookingState,
} from "./state"
import { ScheduleStep } from "./ScheduleStep"
import { ServiceStep } from "./ServiceStep"
import type { BookingStep } from "./types"
import { VehicleStep } from "./VehicleStep"

const VEHICLES = Object.entries(VEHICLE_MULTIPLIERS).map(([type, config]) => ({
  type: type as VehicleType,
  ...config,
}))

export function BookingWizard() {
  const router = useRouter()
  const { user, isLoaded, isSignedIn } = useUser()
  const { apiCall } = useApi()
  const [state, dispatch] = useReducer(bookingReducer, INITIAL_BOOKING_STATE)
  const [services, setServices] = useState<ServiceDTO[]>([])
  const [addOns, setAddOns] = useState<AddOnDTO[]>([])
  const [timeSlots, setTimeSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [timeSlotLoading, setTimeSlotLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  const { selection, step } = state
  const today = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    const stored = window.localStorage.getItem(BOOKING_STORAGE_KEY)
    if (!stored) return

    try {
      dispatch({
        type: "hydrate",
        payload: normalizeBookingState(JSON.parse(stored)),
      })
    } catch {
      window.localStorage.removeItem(BOOKING_STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    void (async () => {
      try {
        const data = await apiCall<{ services: ServiceDTO[]; addOns: AddOnDTO[] }>(
          "GET",
          "/services"
        )
        setServices(data.services)
        setAddOns(data.addOns)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load services")
      } finally {
        setLoading(false)
      }
    })()
  }, [apiCall])

  const selectedService = useMemo(
    () => services.find((service) => service.id === selection.serviceId) ?? null,
    [services, selection.serviceId]
  )

  const selectedVehicle = VEHICLES.find(
    (vehicle) => vehicle.type === selection.vehicleType
  )!

  const selectedAddOns = addOns.filter((addOn) =>
    selection.addOnIds.includes(addOn.id)
  )

  const pricing = useMemo(() => {
    const base = selectedService
      ? Math.round(selectedService.basePrice * selectedVehicle.multiplier)
      : 0
    const addOnTotal = selectedAddOns.reduce((sum, addOn) => sum + addOn.price, 0)
    const subtotal = base + addOnTotal
    const tax = Math.round(subtotal * 0.08)

    return {
      base,
      addOnTotal,
      tax,
      total: subtotal + tax,
    }
  }, [selectedAddOns, selectedService, selectedVehicle.multiplier])

  const refreshTimeSlots = useCallback(
    async (date: string, addOnIds: string[] = selection.addOnIds) => {
      if (!selectedService || !date) return

      setTimeSlotLoading(true)
      setCheckoutError(null)
      setTimeSlots([])

      try {
        const params = new URLSearchParams({
          date,
          serviceId: selectedService.id,
        })
        addOnIds.forEach((id) => params.append("addOnIds", id))
        const response = await apiCall<AvailabilityResponse>(
          "GET",
          `/availability?${params.toString()}`
        )
        setTimeSlots(response.slots.filter((slot) => slot.available).map((slot) => slot.time))
      } catch (err) {
        setCheckoutError(err instanceof Error ? err.message : "Could not load time slots")
        setTimeSlots([])
      } finally {
        setTimeSlotLoading(false)
      }
    },
    [apiCall, selectedService, selection.addOnIds]
  )

  async function handleCheckout() {
    if (!selectedService || !user?.primaryEmailAddress?.emailAddress) return

    setSubmitting(true)
    setCheckoutError(null)

    try {
      const payload: CreateBookingInput = {
        serviceId: selectedService.id,
        vehicleType: selection.vehicleType,
        addOnIds: selection.addOnIds,
        scheduledDate: new Date(`${selection.date}T00:00:00.000Z`).toISOString(),
        timeSlot: selection.timeSlot,
        address: selection.address,
        notes: selection.notes || undefined,
        name: user.fullName || user.firstName || "Veloce customer",
        phone: selection.phone,
        email: user.primaryEmailAddress.emailAddress,
      }

      const response = await apiCall<CreateBookingResponse>("POST", "/bookings", payload)

      if (!response.checkoutUrl) {
        throw new Error("Booking confirmation URL was not returned")
      }

      window.localStorage.removeItem(BOOKING_STORAGE_KEY)
      router.push(response.checkoutUrl)
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed")
    } finally {
      setSubmitting(false)
    }
  }

  function navigateToStep(nextStep: BookingStep) {
    if (!canAccessStep(nextStep, selection)) {
      return
    }

    dispatch({ type: "setStep", payload: nextStep })
  }

  if (!isLoaded || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primary-900 text-white">
        Loading booking experience...
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primary-900 px-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur">
          <h1 className="text-3xl font-black tracking-tight">Sign in to continue</h1>
          <p className="mt-3 text-sm text-primary-100">
            Secure booking and appointment tracking require an authenticated customer
            session.
          </p>
          <button
            type="button"
            onClick={() => router.push("/sign-in")}
            className="mt-6 w-full rounded-xl bg-accent-500 px-5 py-3 font-bold text-white transition hover:bg-accent-600"
          >
            Go to sign in
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(218,122,61,0.18),_transparent_28%),linear-gradient(180deg,#0f2031_0%,#08131f_100%)] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent-400">
              Veloce Booking Engine
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-tight">
              Build your detail in five steps
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-full border border-white/10 px-4 py-2 text-sm text-primary-100 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
          >
            Back home
          </button>
        </div>

        <BookingStepHeader currentStep={step} />

        {error ? (
          <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
            {error}
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <motion.section
            key={step}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"
          >
            {step === 0 ? (
              <ServiceStep
                selectedServiceId={selection.serviceId}
                services={services}
                onSelect={(serviceId) => {
                  dispatch({ type: "selectService", payload: { serviceId } })
                  setTimeSlots([])
                  navigateToStep(1)
                }}
              />
            ) : null}

            {step === 1 ? (
              <VehicleStep
                selectedVehicleType={selection.vehicleType}
                vehicles={VEHICLES}
                onSelect={(vehicleType) => {
                  dispatch({ type: "setVehicle", payload: { vehicleType } })
                  navigateToStep(2)
                }}
              />
            ) : null}

            {step === 2 ? (
              <AddOnsStep
                addOns={addOns}
                selectedAddOnIds={selection.addOnIds}
                onToggle={(addOnId) => {
                  const nextAddOnIds = selection.addOnIds.includes(addOnId)
                    ? selection.addOnIds.filter((id) => id !== addOnId)
                    : [...selection.addOnIds, addOnId]

                  dispatch({ type: "toggleAddOn", payload: { addOnId } })

                  if (selection.date) {
                    void refreshTimeSlots(selection.date, nextAddOnIds)
                  }
                }}
                onContinue={() => navigateToStep(3)}
              />
            ) : null}

            {step === 3 ? (
              <ScheduleStep
                date={selection.date}
                minDate={today}
                selectedTimeSlot={selection.timeSlot}
                timeSlots={timeSlots}
                loading={timeSlotLoading}
                onDateChange={(date) => {
                  dispatch({ type: "setDate", payload: { date } })
                  if (!date) {
                    setTimeSlots([])
                    return
                  }
                  void refreshTimeSlots(date)
                }}
                onSelectTimeSlot={(timeSlot) =>
                  dispatch({ type: "setTimeSlot", payload: { timeSlot } })
                }
                onContinue={() => navigateToStep(4)}
              />
            ) : null}

            {step === 4 ? (
              <CheckoutStep
                email={user?.primaryEmailAddress?.emailAddress ?? ""}
                phone={selection.phone}
                address={selection.address}
                notes={selection.notes}
                checkoutError={checkoutError}
                submitting={submitting}
                canSubmit={Boolean(
                  selection.address.trim() &&
                    selection.phone.trim() &&
                    selection.timeSlot &&
                    selection.date &&
                    selectedService
                )}
                onPhoneChange={(phone) =>
                  dispatch({ type: "setContact", payload: { phone } })
                }
                onAddressChange={(address) =>
                  dispatch({ type: "setContact", payload: { address } })
                }
                onNotesChange={(notes) =>
                  dispatch({ type: "setContact", payload: { notes } })
                }
                onSubmit={() => void handleCheckout()}
              />
            ) : null}

            {step > 0 ? (
              <button
                type="button"
                onClick={() => navigateToStep(getPreviousStep(step))}
                className="mt-8 text-sm text-primary-200 transition hover:text-white"
              >
                Back one step
              </button>
            ) : null}
          </motion.section>

          <BookingSummary
            selectedService={selectedService}
            selectedVehicle={selectedVehicle}
            selectedAddOns={selectedAddOns}
            pricing={pricing}
            selection={selection}
          />
        </div>
      </div>
    </div>
  )
}
