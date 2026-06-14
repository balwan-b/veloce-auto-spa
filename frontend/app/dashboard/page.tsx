"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { BookingDTO } from "@veloce/shared"

import { useApi } from "@/lib/api"

export default function DashboardPage() {
  const { apiCall } = useApi()
  const [bookings, setBookings] = useState<BookingDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [mountedAt] = useState(() => Date.now())
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const data = await apiCall<BookingDTO[]>("GET", "/bookings")
        setBookings(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load bookings")
      } finally {
        setLoading(false)
      }
    })()
  }, [apiCall])

  async function cancelBooking(id: string) {
    try {
      setCancellingId(id)
      setError(null)
      const updated = await apiCall<BookingDTO>("PATCH", `/bookings/${id}/cancel`)
      setBookings((current) =>
        current.map((booking) => (booking.id === id ? updated : booking))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel booking")
    } finally {
      setCancellingId(null)
    }
  }

  function canCancelBooking(booking: BookingDTO) {
    if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
      return false
    }

    return new Date(booking.scheduledDate).getTime() > mountedAt
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-600">
              Customer Portal
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-primary-900">
              Your appointments
            </h1>
          </div>
          <Link
            href="/booking"
            className="rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
          >
            New booking
          </Link>
        </div>

        {error ? (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-[1.75rem] border border-secondary-200 bg-white p-8 text-center text-secondary-900">
            Loading your bookings...
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="rounded-[1.75rem] border border-secondary-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-primary-900">
                      {booking.service.name}
                    </h2>
                    <p className="mt-1 text-sm text-secondary-900">
                      {new Date(booking.scheduledDate).toLocaleDateString()} at{" "}
                      {booking.timeSlot}
                    </p>
                    <p className="mt-2 text-sm text-secondary-900">{booking.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-secondary-900">
                      {booking.status}
                    </p>
                    <p className="mt-3 text-2xl font-black text-primary-900">
                      ${(booking.totalPrice / 100).toFixed(2)}
                    </p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary-900">
                      {booking.paidAt ? "Payment confirmed" : "Awaiting payment confirmation"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-secondary-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary-900">
                      Vehicle
                    </p>
                    <p className="mt-2 text-sm font-semibold text-primary-900">
                      {booking.vehicleType}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary-900">
                      Add-ons
                    </p>
                    <p className="mt-2 text-sm font-semibold text-primary-900">
                      {booking.addOns.length
                        ? booking.addOns.map((addOn) => addOn.name).join(", ")
                        : "No add-ons selected"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary-900">
                      Notes
                    </p>
                    <p className="mt-2 text-sm font-semibold text-primary-900">
                      {booking.notes || "No customer notes added"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-secondary-900">
                    Cancel is available while the booking is still upcoming and before the job has started.
                  </p>
                  {canCancelBooking(booking) ? (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => void cancelBooking(booking.id)}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                    </button>
                  ) : (
                    <span className="text-sm font-semibold text-secondary-900">
                      No customer action available
                    </span>
                  )}
                </div>
              </div>
            ))}

            {!bookings.length ? (
              <div className="rounded-[1.75rem] border border-dashed border-secondary-300 bg-white p-8 text-center text-secondary-900">
                No bookings yet. Start with a detail package and your appointments will appear here with payment and status updates.
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
