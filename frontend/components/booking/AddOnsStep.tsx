import type { AddOnDTO } from "@veloce/shared"

interface AddOnsStepProps {
  addOns: AddOnDTO[]
  selectedAddOnIds: string[]
  onToggle: (addOnId: string) => void
  onContinue: () => void
}

export function AddOnsStep({
  addOns,
  selectedAddOnIds,
  onToggle,
  onContinue,
}: AddOnsStepProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black">Add premium extras</h2>
      <div className="space-y-3">
        {addOns.map((addOn) => {
          const active = selectedAddOnIds.includes(addOn.id)
          return (
            <button
              key={addOn.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(addOn.id)}
              className={`flex w-full items-center justify-between rounded-3xl border p-5 text-left transition ${
                active
                  ? "border-accent-500 bg-accent-500/10"
                  : "border-white/10 bg-white/5 hover:border-accent-400/60"
              }`}
            >
              <div>
                <h3 className="text-lg font-bold">{addOn.name}</h3>
                <p className="mt-1 text-sm text-primary-100">
                  {addOn.description ?? "Premium upgrade for your service"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-black">+${(addOn.price / 100).toFixed(0)}</p>
                <p className="text-xs text-primary-200">+{addOn.duration} min</p>
              </div>
            </button>
          )
        })}
      </div>
      <button
        type="button"
        onClick={onContinue}
        className="rounded-xl bg-accent-500 px-5 py-3 font-bold transition hover:bg-accent-600"
      >
        Continue to schedule
      </button>
    </div>
  )
}
