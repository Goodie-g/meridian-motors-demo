import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";

import { SITE_URL } from "@/lib/constants";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Meridian Motors — Premium cars in Dar es Salaam",
    template: "%s · Meridian Motors",
  },
  description:
    "Discover a curated collection of exceptional new and pre-owned vehicles in Dar es Salaam. Transparent inspections, honest pricing and a personal service.",
  keywords: [
    "car dealership Dar es Salaam",
    "cars for sale Tanzania",
    "premium SUVs Tanzania",
    "used cars Dar es Salaam",
    "Meridian Motors",
  ],
  authors: [{ name: "Meridian Motors" }],
  openGraph: {
    type: "website",
    locale: "en_TZ",
    siteName: "Meridian Motors",
    title: "Meridian Motors — Premium cars in Dar es Salaam",
    description:
      "A curated collection of exceptional vehicles, backed by transparent inspections and a genuinely personal service.",
    images: [
      {
        url: "/vehicles/hero-land-cruiser.webp",
        width: 1200,
        height: 630,
        alt: "Meridian Motors showroom in Dar es Salaam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Meridian Motors — Premium cars in Dar es Salaam",
    description:
      "A curated collection of exceptional vehicles in Dar es Salaam.",
    images: ["/vehicles/hero-land-cruiser.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#11120f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${instrument.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ivory text-ink">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#11120f",
              color: "#f4f1ea",
              border: "1px solid rgba(244,241,234,0.16)",
              borderRadius: "12px",
            },
            className: "font-sans text-sm",
          }}
        />
      </body>
    </html>
  );
}
