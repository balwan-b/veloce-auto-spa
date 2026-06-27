export default function AboutPage() {
  return (
    <div className="min-h-screen bg-primary-900 text-white">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-accent-400 text-xs font-bold tracking-[0.28em] uppercase">
          About Veloce
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">
          Mobile detailing for drivers who care about the finish
        </h1>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            "Veloce is framed as a luxury-first service business, pairing premium detailing packages with a clean, trust-building customer journey.",
            "The product combines authenticated booking, payment confirmation, and role-gated operations into one focused full-stack workflow.",
            "The current release prioritizes dependable scheduling, transparent pricing, and clear operator visibility before expanding into broader integrations.",
          ].map((copy) => (
            <div
              key={copy}
              className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 text-primary-100"
            >
              {copy}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
