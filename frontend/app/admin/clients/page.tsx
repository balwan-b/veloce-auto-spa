"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { AdminClientSummary, PaginatedResponse } from "@veloce/shared"

import { useApi } from "@/lib/api"

export default function AdminClientsPage() {
  const router = useRouter()
  const { apiCall } = useApi()
  const [clients, setClients] = useState<AdminClientSummary[]>([])
  const [search, setSearch] = useState("")
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        setLoading(true)
        setError(null)
        const params = new URLSearchParams({
          page: String(page),
          limit: "9",
        })

        if (query.trim()) {
          params.set("search", query.trim())
        }

        const data = await apiCall<PaginatedResponse<AdminClientSummary>>(
          "GET",
          `/admin/clients?${params.toString()}`
        )

        if (cancelled) return

        setClients(data.items)
        setTotalPages(data.totalPages)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Could not load client directory")
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [apiCall, page, query])

  function submitSearch() {
    setPage(1)
    setQuery(search)
  }

  return (
    <div className="min-h-screen bg-secondary-50 text-primary-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-600">
              Client Directory
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Customer relationship view
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-secondary-900">
              Review repeat customers, spending patterns, and open workload without digging through raw bookings.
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
            className="rounded-full border border-secondary-200 bg-white px-4 py-2 text-sm font-semibold text-primary-900 transition hover:border-secondary-300 hover:bg-secondary-50"
          >
            Schedule Blocks
          </Link>
          <Link
            href="/admin/clients"
            className="rounded-full border border-primary-200 bg-primary-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Client Directory
          </Link>
        </div>

        <section className="rounded-[2rem] border border-secondary-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-2xl font-black">Search customers</h2>
              <p className="mt-2 text-sm text-secondary-900">
                Filter by name, email, or phone number.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-xl">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    submitSearch()
                  }
                }}
                placeholder="Search by customer name, email, or phone"
                className="w-full rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-3 text-sm outline-none transition focus:border-primary-600"
              />
              <button
                type="button"
                onClick={submitSearch}
                className="rounded-2xl bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
              >
                Search
              </button>
            </div>
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {loading ? (
            <div className="mt-6 rounded-2xl border border-secondary-200 bg-secondary-50 p-8 text-center text-secondary-900">
              Loading client directory...
            </div>
          ) : clients.length ? (
            <>
              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {clients.map((client) => (
                  <article
                    key={client.id}
                    className="rounded-[1.75rem] border border-secondary-200 bg-secondary-50 p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-lg font-bold text-primary-900">
                          {[client.firstName, client.lastName].filter(Boolean).join(" ") ||
                            "Customer record"}
                        </p>
                        <p className="mt-1 text-sm text-secondary-900">{client.email}</p>
                        <p className="mt-1 text-sm text-secondary-900">
                          {client.phone || "No phone number on file"}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-secondary-900">
                        {client.role}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary-900">
                          Total bookings
                        </p>
                        <p className="mt-2 text-2xl font-black text-primary-900">
                          {client.totalBookings}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary-900">
                          Lifetime value
                        </p>
                        <p className="mt-2 text-2xl font-black text-primary-900">
                          ${(client.totalSpent / 100).toFixed(2)}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary-900">
                          Active work
                        </p>
                        <p className="mt-2 text-2xl font-black text-primary-900">
                          {client.activeBookings}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary-900">
                          Last booking
                        </p>
                        <p className="mt-2 text-sm font-bold text-primary-900">
                          {client.lastBookingAt
                            ? new Date(client.lastBookingAt).toLocaleDateString()
                            : "No bookings"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-secondary-900">
                      <span>Completed {client.completedBookings}</span>
                      <span>Cancelled {client.cancelledBookings}</span>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-secondary-900">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="rounded-xl border border-secondary-200 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-xl border border-secondary-200 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-secondary-300 bg-secondary-50 p-8 text-center text-secondary-900">
              No customer records matched that search yet.
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
