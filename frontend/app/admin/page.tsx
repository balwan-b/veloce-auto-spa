"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type {
  AdminAnalytics,
  BookingListItem,
  BookingStatus,
  PaginatedResponse,
} from "@veloce/shared"

import { useApi } from "@/lib/api"

type AdminBooking = BookingListItem & {
  status: BookingStatus
  user: NonNullable<BookingListItem["user"]>
}

const statuses = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const

export default function AdminPage() {
  const router = useRouter()
  const { apiCall } = useApi()
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        const data = await apiCall<PaginatedResponse<AdminBooking>>(
          "GET",
          `/admin/bookings?page=${page}&limit=10`
        )

        if (cancelled) return

        setBookings(data.items)
        setTotalPages(data.totalPages)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Failed to load bookings")
      }
    })()

    return () => {
      cancelled = true
    }
  }, [apiCall, page])

  useEffect(() => {
    void (async () => {
      try {
        const analyticsData = await apiCall<AdminAnalytics>("GET", "/admin/analytics")
        setAnalytics(analyticsData)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Admin data could not be loaded. Make sure your Clerk user also has an ADMIN role in the database."
        )
      } finally {
        setLoading(false)
      }
    })()
  }, [apiCall])

  async function updateStatus(id: string, status: AdminBooking["status"]) {
    try {
      setUpdatingId(id)
      const updated = await apiCall<AdminBooking>(
        "PATCH",
        `/admin/bookings/${id}/status`,
        { status }
      )
      setBookings((current) =>
        current.map((booking) => (booking.id === id ? updated : booking))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update booking")
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary-50 text-primary-900">
        Loading admin dashboard...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary-50 text-primary-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-600">
              Live Admin Console
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Operations dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/booking")}
            className="rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
          >
            Open booking wizard
          </button>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          <Link
            href="/admin"
            className="rounded-full border border-secondary-200 bg-white px-4 py-2 text-sm font-semibold text-primary-900 transition hover:border-secondary-300 hover:bg-secondary-50"
          >
            Bookings
          </Link>
          <Link
            href="/admin/schedule"
            className="rounded-full border border-secondary-200 bg-white px-4 py-2 text-sm font-semibold text-primary-900 transition hover:border-secondary-300 hover:bg-secondary-50"
          >
            Schedule Blocks
          </Link>
          <Link
            href="/admin/clients"
            className="rounded-full border border-secondary-200 bg-white px-4 py-2 text-sm font-semibold text-primary-900 transition hover:border-secondary-300 hover:bg-secondary-50"
          >
            Client Directory
          </Link>
        </div>

        {error ? (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              label: "Today's Revenue",
              value: analytics ? `$${(analytics.todayRevenue / 100).toFixed(2)}` : "$0.00",
              detail: "Paid bookings scheduled today",
            },
            {
              label: "Upcoming Bookings",
              value: analytics ? String(analytics.upcomingBookings) : "0",
              detail: "Pending, confirmed, and in-progress jobs",
            },
            {
              label: "Pending Action",
              value: analytics ? String(analytics.pendingBookings) : "0",
              detail: analytics
                ? `${analytics.nextHourBookings} jobs start within the next hour`
                : "Awaiting the latest booking activity",
            },
          ].map((card, index) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-[1.75rem] border border-secondary-200 bg-white p-6 shadow-sm"
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary-900">
                {card.label}
              </p>
              <p className="mt-3 text-3xl font-black">{card.value}</p>
              <p className="mt-2 text-sm text-secondary-900">{card.detail}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 rounded-[2rem] border border-secondary-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black">Recent bookings</h2>
              <p className="text-sm text-secondary-900">
                Booking activity, customer details, and status changes are synced from the API.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-secondary-200 text-secondary-900">
                  <th className="px-3 py-3 font-semibold">Customer</th>
                  <th className="px-3 py-3 font-semibold">Service</th>
                  <th className="px-3 py-3 font-semibold">Schedule</th>
                  <th className="px-3 py-3 font-semibold">Total</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-secondary-100">
                    <td className="px-3 py-4">
                      <p className="font-semibold">
                        {[booking.user.firstName, booking.user.lastName]
                          .filter(Boolean)
                          .join(" ") || "Customer"}
                      </p>
                      <p className="text-secondary-900">{booking.user.email}</p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-semibold">{booking.service.name}</p>
                      <p className="text-secondary-900">{booking.vehicleType}</p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-semibold">
                        {new Date(booking.scheduledDate).toLocaleDateString()}
                      </p>
                      <p className="text-secondary-900">{booking.timeSlot}</p>
                    </td>
                    <td className="px-3 py-4 font-semibold">
                      ${(booking.totalPrice / 100).toFixed(2)}
                    </td>
                    <td className="px-3 py-4">
                      <select
                        value={booking.status}
                        disabled={updatingId === booking.id}
                        onChange={(event) =>
                          void updateStatus(
                            booking.id,
                            event.target.value as AdminBooking["status"]
                          )
                        }
                        className="rounded-xl border border-secondary-200 bg-secondary-50 px-3 py-2"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {!bookings.length ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-secondary-900">
                      No bookings available yet. Once customers place orders, they will appear here.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm text-secondary-900">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-xl border border-secondary-200 px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-xl border border-secondary-200 px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
