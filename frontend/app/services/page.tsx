"use client"

import { useEffect, useState } from "react"
import type { AddOnDTO, ServiceDTO } from "@veloce/shared"

import { useApi } from "@/lib/api"

export default function ServicesPage() {
  const { apiCall } = useApi()
  const [services, setServices] = useState<ServiceDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiCall<{ services: ServiceDTO[]; addOns: AddOnDTO[] }>(
          "GET",
          "/services"
        )

        if (!cancelled) {
          setServices(data.services)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "The service catalog could not be loaded right now."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [apiCall])

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-600">
          Services
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-primary-900">
          Premium detail packages
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-secondary-900">
          Explore the core packages, transparent starting prices, and what each
          appointment includes before entering the guided booking flow.
        </p>

        {error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-8 rounded-[1.75rem] border border-secondary-200 bg-white p-8 text-center text-secondary-900 shadow-sm">
            Loading the current service catalog...
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="rounded-[1.75rem] border border-secondary-200 bg-white p-6 shadow-sm"
              >
                <h2 className="text-2xl font-black text-primary-900">{service.name}</h2>
                <p className="mt-3 text-sm text-secondary-900">{service.description}</p>
                <div className="mt-5 flex items-end justify-between">
                  <p className="text-3xl font-black text-primary-900">
                    ${(service.basePrice / 100).toFixed(0)}
                  </p>
                  <p className="text-sm text-secondary-900">
                    {service.durationMinutes} mins
                  </p>
                </div>
                <ul className="mt-5 space-y-2 text-sm text-secondary-900">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-accent-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}

            {!services.length ? (
              <div className="rounded-[1.75rem] border border-dashed border-secondary-300 bg-white p-8 text-center text-secondary-900 md:col-span-3">
                No services are published yet. The booking flow will unlock as soon as
                the catalog is available.
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
