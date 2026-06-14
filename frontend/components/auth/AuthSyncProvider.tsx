"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { useUser } from "@clerk/nextjs"
import type { UserDTO } from "@veloce/shared"

import { useApi } from "@/lib/api"

interface AuthContextValue {
  dbUser: UserDTO | null
  loading: boolean
  isAdmin: boolean
  refreshUser: () => Promise<void>
}

const AuthSyncContext = createContext<AuthContextValue | null>(null)

export function AuthSyncProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded, isSignedIn } = useUser()
  const { apiCall } = useApi()
  const [dbUser, setDbUser] = useState<UserDTO | null>(null)
  const [syncedClerkUserId, setSyncedClerkUserId] = useState<string | null>(null)

  async function refreshUser() {
    if (!isSignedIn || !user?.id) {
      return
    }

    try {
      const currentUser = await apiCall<UserDTO>("GET", "/auth/me")
      setDbUser(currentUser)
    } catch {
      setDbUser(null)
    } finally {
      setSyncedClerkUserId(user.id)
    }
  }

  useEffect(() => {
    let cancelled = false

    if (!isLoaded) {
      return
    }

    if (!isSignedIn || !user?.id) {
      return
    }

    apiCall<UserDTO>("GET", "/auth/me")
      .then((currentUser) => {
        if (cancelled) return
        setDbUser(currentUser)
      })
      .catch(() => {
        if (cancelled) return
        setDbUser(null)
      })
      .finally(() => {
        if (!cancelled) {
          setSyncedClerkUserId(user.id)
        }
      })

    return () => {
      cancelled = true
    }
  }, [apiCall, isLoaded, isSignedIn, user?.id])

  const effectiveUser =
    isSignedIn && syncedClerkUserId === user?.id ? dbUser : null

  return (
    <AuthSyncContext.Provider
      value={{
        dbUser: effectiveUser,
        loading: !isLoaded || (Boolean(isSignedIn && user?.id) && syncedClerkUserId !== user?.id),
        isAdmin: effectiveUser?.role === "ADMIN",
        refreshUser,
      }}
    >
      {children}
    </AuthSyncContext.Provider>
  )
}

export function useAppAuth() {
  const context = useContext(AuthSyncContext)

  if (!context) {
    throw new Error("useAppAuth must be used within an AuthSyncProvider")
  }

  return context
}
