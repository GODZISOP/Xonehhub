import type { Metadata, Viewport } from "next";
import { Syne, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://xonehub.com"),
  title: {
    default: "X ONE HUB — US LLC Formation, Amazon FBA & Global Payment Solutions",
    template: "%s | X ONE HUB",
  },
  description:
    "X ONE HUB helps global founders and e-commerce sellers with turnkey US LLC formation (Wyoming, Florida, Texas), verified Stripe & US bank accounts, and complete Amazon FBA store management.",
  keywords: [
    "X ONE HUB",
    "X-One Hub",
    "US LLC Formation",
    "Wyoming LLC",
    "Florida LLC",
    "Texas LLC",
    "Amazon Seller Central Setup",
    "Amazon FBA Automation",
    "Amazon PPC Management",
    "Stripe Account Setup",
    "US Bank Account for Non Residents",
    "Wise Business Setup",
  ],
  authors: [{ name: "X ONE HUB", url: "https://xonehub.com" }],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "X ONE HUB — US LLC Formation, Amazon FBA & Global Payment Solutions",
    description:
      "Turnkey US company registration, verified Stripe & banking setup, and hands-free Amazon FBA growth for international sellers.",
    url: "https://xonehub.com",
    siteName: "X ONE HUB",
    images: [
      {
        url: "/images/hero-showcase.png",
        width: 1200,
        height: 630,
        alt: "X ONE HUB Global Business Services",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "X ONE HUB — US LLC Formation, Amazon FBA & Global Payment Solutions",
    description:
      "Turnkey US company registration, verified Stripe & banking setup, and hands-free Amazon FBA growth for international sellers.",
    images: ["/images/hero-showcase.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${plusJakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-white text-[#0f0f17] selection:bg-purple-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
