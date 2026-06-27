"use client"

import React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs"

import { useAppAuth } from "@/components/auth/AuthSyncProvider"

export default function Home() {
  const router = useRouter()
  const { isSignedIn } = useUser()
  const { isAdmin } = useAppAuth()

  return (
    <div className="bg-primary-900 text-white font-sans min-h-screen flex flex-col justify-between antialiased selection:bg-accent-500 selection:text-white">
      <header className="px-6 h-20 flex justify-between items-center w-full max-w-7xl mx-auto border-b border-white/5 sticky top-0 bg-primary-900/80 backdrop-blur-md z-50">
        <button
          type="button"
          aria-label="Go to the Veloce Auto Spa home page"
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => router.push("/")}
        >
          <span className="text-xl font-black tracking-widest bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
            VELOCE AUTO SPA
          </span>
          <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 bg-accent-500 text-white rounded-full">
            Luxury Mobile Care
          </span>
        </button>
        <div className="flex items-center gap-6">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="text-xs font-bold uppercase tracking-widest text-primary-100 hover:text-accent-500 transition-colors"
            >
              Admin Panel
            </button>
          ) : null}
          {!isSignedIn ? (
            <>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="text-xs font-bold uppercase tracking-widest text-primary-100 hover:text-accent-500 transition-colors"
                >
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="py-2.5 px-5 bg-accent-500 hover:bg-accent-600 text-white text-xs font-black uppercase tracking-widest rounded-lg transition-all shadow-md shadow-accent-500/20 active:scale-95"
                >
                  Sign Up
                </button>
              </SignUpButton>
            </>
          ) : (
            <UserButton />
          )}
          {isSignedIn && (
            <button
              type="button"
              onClick={() => router.push("/booking")}
              className="py-2.5 px-5 bg-accent-500 hover:bg-accent-600 text-white text-xs font-black uppercase tracking-widest rounded-lg transition-all shadow-md shadow-accent-500/20 active:scale-95"
            >
              Book Session
            </button>
          )}
        </div>
      </header>

      <main className="flex-grow flex flex-col justify-center items-center py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full relative">
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-primary-600/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-accent-500/5 blur-[120px] pointer-events-none" />

        <div className="text-center max-w-3xl space-y-8 relative z-10">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-accent-400">
              Premium Mobile Detailing Platform
            </p>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none">
              Premium paint, interior, and ceramic care.<br />
              <span className="bg-gradient-to-r from-accent-500 to-emerald-400 bg-clip-text text-transparent">
                Scheduled around your day.
              </span>
            </h1>
            <p className="text-primary-100 opacity-80 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-medium">
              Veloce Auto Spa packages a polished customer booking experience,
              secure checkout, and an operations dashboard into one luxury-first
              service platform for modern detailing businesses.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => router.push("/booking")}
              className="w-full sm:w-auto py-4 px-8 bg-accent-500 hover:bg-accent-600 text-white text-xs font-extrabold uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-accent-500/10 hover:shadow-accent-500/25 active:scale-95 flex items-center justify-center gap-2"
            >
              Start Booking Flow
            </button>

            <Link
              href="/services"
              className="w-full sm:w-auto py-4 px-8 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white text-xs font-extrabold uppercase tracking-widest rounded-lg transition-all active:scale-95 flex items-center justify-center"
            >
              Explore Services
            </Link>
          </div>

          <div className="grid gap-3 rounded-3xl border border-white/10 bg-white/5 p-4 text-left sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-accent-300">
                Booking
              </p>
              <p className="mt-2 text-sm text-primary-100">
                Guided service selection, dynamic pricing, and live availability.
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-accent-300">
                Payments
              </p>
              <p className="mt-2 text-sm text-primary-100">
                Demo checkout flow with immediate booking confirmation and status sync.
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-accent-300">
                Operations
              </p>
              <p className="mt-2 text-sm text-primary-100">
                Role-gated admin analytics, booking management, and scheduling controls.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-lg mx-auto">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="w-full sm:w-auto py-4 px-8 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white text-xs font-extrabold uppercase tracking-widest rounded-lg transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                View Admin Dashboard
              </button>
            ) : null}
            <Link
              href="/about"
              className="text-sm font-semibold text-primary-100 transition hover:text-white"
            >
              Read the project story
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 max-w-4xl mx-auto text-left">
            <div className="bg-white/5 border border-white/5 rounded-xl p-5 backdrop-blur-sm">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-accent-300">
                Customer Experience
              </span>
              <h3 className="mt-3 font-bold text-sm text-white uppercase tracking-wider mb-1">
                On-demand booking
              </h3>
              <p className="text-xxs text-primary-100 opacity-70 leading-relaxed">
                Customers can configure a detail package, choose a date, and confirm the booking in one guided flow.
              </p>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl p-5 backdrop-blur-sm">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-accent-300">
                Reliability
              </span>
              <h3 className="mt-3 font-bold text-sm text-white uppercase tracking-wider mb-1">
                Verified availability
              </h3>
              <p className="text-xxs text-primary-100 opacity-70 leading-relaxed">
                Time slots are priced dynamically and revalidated server-side before confirmation to reduce scheduling conflicts.
              </p>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl p-5 backdrop-blur-sm">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-accent-300">
                Operations
              </span>
              <h3 className="mt-3 font-bold text-sm text-white uppercase tracking-wider mb-1">
                Business dashboard
              </h3>
              <p className="text-xxs text-primary-100 opacity-70 leading-relaxed">
                Admins can review bookings, update status, and monitor core business metrics from one surface.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-white/5 text-center text-xxs text-primary-100 opacity-60 max-w-7xl w-full mx-auto space-y-2">
        <p>© 2026 Veloce Auto Spa Inc. All rights reserved.</p>
        <p className="leading-loose">
          Licensed • Insured • Inspected • Powered by Next.js and Tailwind CSS
        </p>
      </footer>
    </div>
  )
}
