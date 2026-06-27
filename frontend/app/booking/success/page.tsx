"use client"

import { Suspense, useEffect, useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { BookingDTO } from "@veloce/shared"
import { BookingStatus } from "@veloce/shared"

import { useApi } from "@/lib/api"

function SuccessContent() {
  const params = useSearchParams()
  const bookingId = params.get("booking_id")
  const sessionId = params.get("session_id")
  const { apiCall } = useApi()
  const [booking, setBooking] = useState<BookingDTO | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!bookingId && !sessionId) return

    void (async () => {
      try {
        const data = bookingId
          ? await apiCall<BookingDTO>("GET", `/bookings/${bookingId}`)
          : await apiCall<BookingDTO>("GET", `/bookings/session/${sessionId}`)
        setBooking(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load booking")
      }
    })()
  }, [apiCall, bookingId, sessionId])

  const isConfirmed = booking?.status === BookingStatus.CONFIRMED

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-xl rounded-[2rem] border border-secondary-200 bg-white p-8 shadow-lg"
    >
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-600">
        {isConfirmed ? "Booking confirmed" : "Booking saved"}
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-primary-900">
        {isConfirmed ? "Your detail is confirmed" : "We are finalizing your booking"}
      </h1>
      <p className="mt-3 text-secondary-900">
        {isConfirmed
          ? "Your booking has been saved and confirmed for this demo flow."
          : "Your booking has been saved. We are waiting for the booking record to finish syncing."}
      </p>

      {error ? (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {booking ? (
        <div className="mt-6 space-y-3 rounded-2xl bg-secondary-50 p-5 text-sm text-primary-900">
          <p>
            <span className="font-semibold">Service:</span> {booking.service.name}
          </p>
          <p>
            <span className="font-semibold">Date:</span>{" "}
            {new Date(booking.scheduledDate).toLocaleDateString()} at{" "}
            {booking.timeSlot}
          </p>
          <p>
            <span className="font-semibold">Address:</span> {booking.address}
          </p>
          <p>
            <span className="font-semibold">Total:</span> $
            {(booking.totalPrice / 100).toFixed(2)}
          </p>
          <p>
            <span className="font-semibold">Status:</span> {booking.status}
          </p>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/dashboard"
          className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
        >
          View dashboard
        </Link>
        <Link
          href="/"
          className="rounded-xl border border-secondary-200 px-5 py-3 text-sm font-bold text-primary-900 transition hover:bg-secondary-50"
        >
          Return home
        </Link>
      </div>
    </motion.div>
  )
}

export default function BookingSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary-50 px-4">
      <Suspense
        fallback={
          <div className="w-full max-w-xl rounded-[2rem] border border-secondary-200 bg-white p-8 shadow-lg">
            Loading confirmation...
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </div>
  )
}
