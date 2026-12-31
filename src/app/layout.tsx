import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getLocale } from "next-intl/server";
import { TooltipProvider } from "@/components/ui/tooltip";
import { organizationSchema, websiteSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import Script from "next/script";
import { getDirection, getHtmlLang } from "@/i18n/locale-registry";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "TimeDate - World-Class Time, Date & Conversion Tools",
    template: "%s | TimeDate",
  },
  description:
    "TimeDate provides world-class time, date, calendar, calculator, and conversion utilities. Free online tools for every need.",
  keywords: [
    "time converter",
    "date calculator",
    "world clock",
    "timezone converter",
    "calendar",
    "age calculator",
    "unit converter",
    "currency converter",
  ],
  authors: [{ name: "TimeDate" }],
  creator: "TimeDate",
  publisher: "TimeDate",
  verification: {
    google: "znjZGMP4g_L033i4p5ZKO8GcYd4FY0yN3xInNHa7x78",
  },
  metadataBase: new URL("https://timedate.online"),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "TimeDate",
    title: "TimeDate - World-Class Time, Date & Conversion Tools",
    description:
      "World-class utilities for time, date, calculations, and more.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TimeDate",
    description: "World-class utilities for time, date, calculations, and more.",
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={getHtmlLang(locale)}
      dir={getDirection(locale)}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema()} />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0f172a" />
        <link rel="apple-touch-icon" href="/icons/icon-192.svg" />
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`,
          }}
        />
        <Script
          id="register-sw"
          strategy="afterInteractive"
        >
          {`if('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js'); }); }`}
        </Script>
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <NextIntlClientProvider messages={messages}>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
