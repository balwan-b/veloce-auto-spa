interface CheckoutStepProps {
  email: string
  phone: string
  address: string
  notes: string
  checkoutError: string | null
  submitting: boolean
  canSubmit: boolean
  onPhoneChange: (value: string) => void
  onAddressChange: (value: string) => void
  onNotesChange: (value: string) => void
  onSubmit: () => void
}

export function CheckoutStep({
  email,
  phone,
  address,
  notes,
  checkoutError,
  submitting,
  canSubmit,
  onPhoneChange,
  onAddressChange,
  onNotesChange,
  onSubmit,
}: CheckoutStepProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black">Contact and service address</h2>
      <div className="grid gap-5">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-primary-100">Email</span>
          <input
            disabled
            value={email}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-primary-200 outline-none"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-semibold text-primary-100">Phone</span>
          <input
            value={phone}
            onChange={(event) => onPhoneChange(event.target.value)}
            placeholder="(555) 123-4567"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-semibold text-primary-100">Service address</span>
          <textarea
            rows={4}
            value={address}
            onChange={(event) => onAddressChange(event.target.value)}
            placeholder="Street, city, state, ZIP"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-semibold text-primary-100">Notes</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Gate code, parking notes, or anything our detailer should know"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
        </label>
      </div>
      {checkoutError ? (
        <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
          {checkoutError}
        </div>
      ) : null}
      <button
        type="button"
        disabled={!canSubmit || submitting}
        onClick={onSubmit}
        className="rounded-xl bg-accent-500 px-5 py-3 font-bold transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Redirecting to Stripe..." : "Pay with Stripe"}
      </button>
    </div>
  )
}
