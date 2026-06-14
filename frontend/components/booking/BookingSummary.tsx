import type { BookingSummaryData } from "./types"

export function BookingSummary({
  selectedService,
  selectedVehicle,
  selectedAddOns,
  pricing,
  selection,
}: BookingSummaryData) {
  return (
    <aside className="h-fit rounded-[2rem] border border-white/10 bg-black/20 p-6 backdrop-blur">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent-400">
        Summary
      </p>
      <div className="mt-5 space-y-4">
        <div>
          <p className="text-sm text-primary-200">Service</p>
          <p className="text-lg font-bold">
            {selectedService?.name ?? "Choose a package"}
          </p>
        </div>
        <div>
          <p className="text-sm text-primary-200">Vehicle</p>
          <p className="text-lg font-bold">{selectedVehicle.label}</p>
        </div>
        <div>
          <p className="text-sm text-primary-200">Add-ons</p>
          <div className="mt-2 space-y-2 text-sm">
            {selectedAddOns.length ? (
              selectedAddOns.map((addOn) => (
                <div key={addOn.id} className="flex justify-between gap-3">
                  <span>{addOn.name}</span>
                  <span>${(addOn.price / 100).toFixed(0)}</span>
                </div>
              ))
            ) : (
              <p className="text-primary-300">None selected yet</p>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <div className="flex justify-between">
            <span>Base</span>
            <span>${(pricing.base / 100).toFixed(2)}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span>Add-ons</span>
            <span>${(pricing.addOnTotal / 100).toFixed(2)}</span>
          </div>
          <div className="mt-2 flex justify-between">
            <span>Tax</span>
            <span>${(pricing.tax / 100).toFixed(2)}</span>
          </div>
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-base font-black">
            <span>Total</span>
            <span>${(pricing.total / 100).toFixed(2)}</span>
          </div>
        </div>
        <div className="text-sm text-primary-200">
          <p>{selection.date || "Date pending"}</p>
          <p>{selection.timeSlot || "Time pending"}</p>
          <p className="mt-2">{selection.address || "Address pending"}</p>
        </div>
      </div>
    </aside>
  )
}
