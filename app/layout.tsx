// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://soumyajana.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Soumya Jana | Software Engineer & Backend Developer",
  description:
    "Soumya Jana is a Software Engineer specializing in backend engineering, manufacturing technology, and AI-driven solutions with Node.js, Python, FastAPI, and Ruby on Rails.",
  keywords: [
    "Soumya Jana",
    "Software Engineer",
    "Backend Developer",
    "Node.js Developer",
    "Express.js",
    "SQL",
    "PostgreSQL",
    "REST APIs",
    "Backend Engineer",
    "Database Schema Design",
    "Python Developer",
    "FastAPI",
    "Ruby on Rails",
    "Manufacturing Software",
    "AI Automation",
  ],
  authors: [{ name: "Soumya Jana", url: siteUrl }],
  creator: "Soumya Jana",
  publisher: "Soumya Jana",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Soumya Jana | Software Engineer & Backend Developer",
    description:
      "Scalable backend systems, REST APIs, and AI-powered automation for manufacturing, built by Soumya Jana.",
    siteName: "Soumya Jana Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Soumya Jana | Software Engineer & Backend Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Soumya Jana | Software Engineer & Backend Developer",
    description:
      "Scalable backend systems, REST APIs, and AI-powered automation for manufacturing, built by Soumya Jana.",
    creator: "@soumyajana466",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Runs before first paint so the saved or system theme never flashes
const themeScript = `(function () {
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  var light = saved ? saved === "light" : matchMedia("(prefers-color-scheme: light)").matches;
  document.body.classList.toggle("light", light);
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={manrope.variable}>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
