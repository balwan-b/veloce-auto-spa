import type { VehicleType } from "@veloce/shared"

import type { BookingVehicleOption } from "./types"

interface VehicleStepProps {
  selectedVehicleType: VehicleType
  vehicles: BookingVehicleOption[]
  onSelect: (vehicleType: VehicleType) => void
}

export function VehicleStep({
  selectedVehicleType,
  vehicles,
  onSelect,
}: VehicleStepProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black">Pick your vehicle size</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {vehicles.map((vehicle) => (
          <button
            key={vehicle.type}
            type="button"
            onClick={() => onSelect(vehicle.type)}
            className={`rounded-3xl border p-5 text-left transition ${
              selectedVehicleType === vehicle.type
                ? "border-accent-500 bg-accent-500/10"
                : "border-white/10 bg-white/5 hover:border-accent-400/60"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-primary-200">
              {vehicle.icon}
            </p>
            <h3 className="mt-3 text-xl font-bold">{vehicle.label}</h3>
            <p className="mt-2 text-sm text-primary-100">
              {vehicle.multiplier.toFixed(1)}x pricing multiplier
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}
