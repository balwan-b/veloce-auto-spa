import type { ServiceDTO } from "@veloce/shared"

interface ServiceStepProps {
  selectedServiceId: string
  services: ServiceDTO[]
  onSelect: (serviceId: string) => void
}

export function ServiceStep({
  selectedServiceId,
  services,
  onSelect,
}: ServiceStepProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black">Choose your service</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            onClick={() => onSelect(service.id)}
            className={`rounded-3xl border p-5 text-left transition ${
              selectedServiceId === service.id
                ? "border-accent-500 bg-accent-500/10"
                : "border-white/10 bg-white/5 hover:border-accent-400/60"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">{service.name}</h3>
                <p className="mt-2 text-sm text-primary-100">{service.description}</p>
              </div>
              {service.isPopular ? (
                <span className="rounded-full bg-accent-500 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Popular
                </span>
              ) : null}
            </div>
            <div className="mt-5 flex items-end justify-between">
              <div className="text-sm text-primary-200">{service.durationMinutes} mins</div>
              <div className="text-2xl font-black">
                ${(service.basePrice / 100).toFixed(0)}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
