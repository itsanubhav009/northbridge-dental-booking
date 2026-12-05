import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import { BookingProvider } from "@/components/booking/booking-context"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://northbridge-dental-booking.vercel.app"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Northbridge Dental · Book your dentist in Leeds in 60 seconds",
    template: "%s · Northbridge Dental",
  },
  description:
    "Private dental clinic in Headingley, Leeds. See real appointment times and upfront prices, book in about a minute and get reminders by text or WhatsApp.",
  applicationName: "Northbridge",
  // Sample business: noindex for every search engine so it never ranks as a real clinic.
  // Only the Internet Archive's bot may archive it (it doesn't rank businesses).
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  other: { "archive.org_bot": "index, follow" },
  openGraph: {
    type: "website",
    siteName: "Northbridge",
    title: "Northbridge · Dental booking website",
    description: "Book a dentist in 60 seconds: live slots, upfront prices, SMS and WhatsApp reminders.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Northbridge dental booking website" }],
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
}

export const viewport: Viewport = {
  themeColor: "#0f5257",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <BookingProvider>{children}</BookingProvider>
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
