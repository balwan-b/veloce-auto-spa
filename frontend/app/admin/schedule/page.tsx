"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { AvailabilityBlockDTO } from "@veloce/shared"

import { useApi } from "@/lib/api"

const today = new Date().toISOString().slice(0, 10)

export default function AdminSchedulePage() {
  const router = useRouter()
  const { apiCall } = useApi()
  const [blocks, setBlocks] = useState<AvailabilityBlockDTO[]>([])
  const [blockedDate, setBlockedDate] = useState(today)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    apiCall<AvailabilityBlockDTO[]>("GET", "/admin/availability/blocks")
      .then((data) => {
        if (!cancelled) {
          setBlocks(data)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load blocked dates")
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [apiCall])

  const upcomingCount = useMemo(
    () => blocks.filter((block) => new Date(block.blockedDate) >= new Date(`${today}T00:00:00.000Z`)).length,
    [blocks]
  )

  async function handleBlockDate() {
    try {
      setSaving(true)
      setError(null)
      setSuccessMessage(null)

      const created = await apiCall<AvailabilityBlockDTO>("POST", "/admin/availability/block", {
        blockedDate: new Date(`${blockedDate}T00:00:00.000Z`).toISOString(),
        reason: reason.trim() || undefined,
      })

      setBlocks((current) =>
        [...current, created].sort(
          (left, right) =>
            new Date(left.blockedDate).getTime() - new Date(right.blockedDate).getTime()
        )
      )
      setReason("")
      setSuccessMessage("Blocked date added to the schedule.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not block that date")
    } finally {
      setSaving(false)
    }
  }

  async function handleUnblock(id: string) {
    try {
      setDeletingId(id)
      setError(null)
      setSuccessMessage(null)
      await apiCall<AvailabilityBlockDTO>("DELETE", `/admin/availability/block/${id}`)
      setBlocks((current) => current.filter((block) => block.id !== id))
      setSuccessMessage("Blocked date removed from the schedule.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove blocked date")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50 text-primary-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-600">
              Admin Schedule
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Schedule blocking calendar
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-secondary-900">
              Use date blocks to protect holidays, team outages, and maintenance windows from new bookings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/admin")}
            className="rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
          >
            Back to admin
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
            className="rounded-full border border-primary-200 bg-primary-900 px-4 py-2 text-sm font-semibold text-white"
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

        {successMessage ? (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <section className="rounded-[2rem] border border-secondary-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-600">
              Add Block
            </p>
            <h2 className="mt-3 text-2xl font-black">Protect a service day</h2>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-primary-900">
                  Blocked date
                </span>
                <input
                  type="date"
                  min={today}
                  value={blockedDate}
                  onChange={(event) => setBlockedDate(event.target.value)}
                  className="w-full rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-3 text-sm outline-none transition focus:border-primary-600"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-primary-900">
                  Reason
                </span>
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows={4}
                  placeholder="Optional note for why this day is unavailable"
                  className="w-full rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-3 text-sm outline-none transition focus:border-primary-600"
                />
              </label>
              <button
                type="button"
                disabled={saving || !blockedDate}
                onClick={() => void handleBlockDate()}
                className="w-full rounded-2xl bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Blocking date..." : "Block this date"}
              </button>
            </div>
          </section>

          <section className="rounded-[2rem] border border-secondary-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-600">
                  Upcoming blocks
                </p>
                <h2 className="mt-3 text-2xl font-black">{upcomingCount} protected dates</h2>
              </div>
              <p className="text-sm text-secondary-900">
                These dates are excluded from booking availability.
              </p>
            </div>

            {loading ? (
              <div className="mt-6 rounded-2xl border border-secondary-200 bg-secondary-50 p-8 text-center text-secondary-900">
                Loading blocked dates...
              </div>
            ) : blocks.length ? (
              <div className="mt-6 space-y-4">
                {blocks.map((block) => (
                  <article
                    key={block.id}
                    className="flex flex-col gap-4 rounded-2xl border border-secondary-200 bg-secondary-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-lg font-bold text-primary-900">
                        {new Date(block.blockedDate).toLocaleDateString(undefined, {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <p className="mt-1 text-sm text-secondary-900">
                        {block.reason || "No internal note added for this blocked date."}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === block.id}
                      onClick={() => void handleUnblock(block.id)}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === block.id ? "Removing..." : "Remove block"}
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-secondary-300 bg-secondary-50 p-8 text-center text-secondary-900">
                No blocked dates yet. Add one when you want to protect a holiday, offsite day, or unavailable shift.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
