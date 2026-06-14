import { BOOKING_STEPS } from "./state"
import type { BookingStep } from "./types"

interface BookingStepHeaderProps {
  currentStep: BookingStep
}

export function BookingStepHeader({ currentStep }: BookingStepHeaderProps) {
  return (
    <div className="mb-8 grid gap-3 md:grid-cols-5" aria-label="Booking progress">
      {BOOKING_STEPS.map((label, index) => (
        <div
          key={label}
          aria-current={index === currentStep ? "step" : undefined}
          className={`rounded-2xl border px-4 py-3 ${
            index <= currentStep
              ? "border-accent-500 bg-accent-500/10"
              : "border-white/10 bg-white/5"
          }`}
        >
          <p className="text-xs uppercase tracking-[0.2em] text-primary-200">
            Step {index + 1}
          </p>
          <p className="mt-1 font-semibold">{label}</p>
        </div>
      ))}
    </div>
  )
}
