import { ClerkProvider } from "@clerk/nextjs"
import { shadcn } from "@clerk/ui/themes"
import type { Metadata } from "next"

import "./globals.css"
import { AuthSyncProvider } from "@/components/auth/AuthSyncProvider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

export const metadata: Metadata = {
  title: "Veloce Auto Spa",
  description:
    "Premium mobile detailing with Clerk-authenticated booking, Stripe checkout, and a live admin dashboard.",
  metadataBase: new URL(appUrl),
  openGraph: {
    title: "Veloce Auto Spa",
    description:
      "A portfolio-grade booking and operations platform for premium mobile detailing.",
    type: "website",
    images: [
      {
        url: "/stitch/screenshots/step-1-services.png",
        width: 1600,
        height: 900,
        alt: "Veloce Auto Spa booking flow",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Veloce Auto Spa",
    description:
      "Premium mobile detailing with a polished booking engine and admin operations dashboard.",
    images: ["/stitch/screenshots/step-1-services.png"],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="antialiased font-sans"
    >
      <body>
        <ClerkProvider appearance={{ theme: shadcn }}>
          <AuthSyncProvider>
            <ThemeProvider>{children}</ThemeProvider>
          </AuthSyncProvider>
          <Toaster />
        </ClerkProvider>
      </body>
    </html>
  )
}
