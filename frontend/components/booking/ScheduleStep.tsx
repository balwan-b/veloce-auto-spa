interface ScheduleStepProps {
  date: string
  minDate: string
  selectedTimeSlot: string
  timeSlots: string[]
  loading: boolean
  onDateChange: (date: string) => void
  onSelectTimeSlot: (timeSlot: string) => void
  onContinue: () => void
}

export function ScheduleStep({
  date,
  minDate,
  selectedTimeSlot,
  timeSlots,
  loading,
  onDateChange,
  onSelectTimeSlot,
  onContinue,
}: ScheduleStepProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black">Choose date and time</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-primary-100">Service date</span>
          <input
            type="date"
            min={minDate}
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
        </label>
        <div className="space-y-2">
          <span className="text-sm font-semibold text-primary-100">Available slots</span>
          <div className="grid max-h-56 grid-cols-2 gap-2 overflow-auto rounded-2xl border border-white/10 bg-white/5 p-3">
            {loading ? (
              <p className="col-span-2 text-sm text-primary-200">Loading slots...</p>
            ) : timeSlots.length ? (
              timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onSelectTimeSlot(slot)}
                  className={`rounded-xl px-3 py-2 text-sm transition ${
                    selectedTimeSlot === slot
                      ? "bg-accent-500 font-bold text-white"
                      : "bg-primary-900/60 text-primary-100 hover:bg-primary-800"
                  }`}
                >
                  {slot}
                </button>
              ))
            ) : (
              <p className="col-span-2 text-sm text-primary-200">
                {date
                  ? "No slots available for this configuration. Try another date or remove an add-on."
                  : "Pick a date to load availability."}
              </p>
            )}
          </div>
        </div>
      </div>
      <button
        type="button"
        disabled={!date || !selectedTimeSlot}
        onClick={onContinue}
        className="rounded-xl bg-accent-500 px-5 py-3 font-bold transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Continue to checkout
      </button>
    </div>
  )
}
