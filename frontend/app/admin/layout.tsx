"use client"

import Link from "next/link"
import type { ReactNode } from "react"

import { useAppAuth } from "@/components/auth/AuthSyncProvider"

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { dbUser, isAdmin, loading } = useAppAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary-50 text-primary-900">
        Verifying admin access...
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary-50 px-4">
        <div className="w-full max-w-xl rounded-[2rem] border border-secondary-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-600">
            Access Restricted
          </p>
          <h1 className="mt-3 text-3xl font-black text-primary-900">
            You do not have admin access
          </h1>
          <p className="mt-4 text-sm text-secondary-900">
            {dbUser
              ? `Signed in as ${dbUser.email}. Ask an administrator to promote this account in Neon or add the email to CLERK_ADMIN_EMAILS.`
              : "This account is authenticated, but no admin role is attached to it yet."}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="rounded-2xl bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-900"
            >
              Go to dashboard
            </Link>
            <Link
              href="/booking"
              className="rounded-2xl border border-secondary-200 px-5 py-3 text-sm font-bold text-primary-900 transition hover:bg-secondary-50"
            >
              Open booking flow
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
