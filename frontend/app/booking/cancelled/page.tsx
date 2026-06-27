import Link from "next/link"

export default function BookingCancelledPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary-50 px-4">
      <div className="w-full max-w-xl rounded-[2rem] border border-secondary-200 bg-white p-8 shadow-lg">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-secondary-900">
          Checkout cancelled
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-primary-900">
          Your booking is still saved
        </h1>
        <p className="mt-3 text-secondary-900">
          No real charge was made. You can jump back into the booking wizard and
          try the demo booking flow again whenever you are ready.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/booking"
            className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
          >
            Retry booking
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-secondary-200 px-5 py-3 text-sm font-bold text-primary-900 transition hover:bg-secondary-50"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  )
}
