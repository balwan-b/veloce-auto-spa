"use client"

import { useEffect, useState } from "react"
import type { AddOnDTO, ServiceDTO } from "@veloce/shared"

import { useApi } from "@/lib/api"

export default function ServicesPage() {
  const { apiCall } = useApi()
  const [services, setServices] = useState<ServiceDTO[]>([])

  useEffect(() => {
    void (async () => {
      const data = await apiCall<{ services: ServiceDTO[]; addOns: AddOnDTO[] }>(
        "GET",
        "/services"
      )
      setServices(data.services)
    })()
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
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
