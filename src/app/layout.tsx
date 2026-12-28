import Navbar from "@/components/navbar";
import { AmbientGrid } from "@/components/holiday/ambient-grid";
import { FestiveDecor } from "@/components/holiday/festive-decor";
import { HolidayProvider } from "@/components/holiday/holiday-provider";
import { SEASON_SCRIPT_CONDITION } from "@/components/holiday/season";
import { SnowfallOverlay } from "@/components/holiday/snowfall-overlay";
import { WelcomeModal } from "@/components/holiday/welcome-modal";
import { ThemeFavicon } from "@/components/theme-favicon";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-mono",
});

const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const bingSiteVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(DATA.url),
  title: {
    default: `${DATA.name} — Software Developer`,
    template: `%s | ${DATA.name}`,
  },
  description: DATA.description,
  authors: [{ name: DATA.name, url: DATA.url }],
  creator: DATA.name,
  publisher: DATA.name,
  icons: {
    icon: [
      {
        url: "/favicon-light.ico",
        sizes: "any",
        type: "image/x-icon",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-dark.ico",
        sizes: "any",
        type: "image/x-icon",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/favicon-holiday-light.svg",
        sizes: "any",
        type: "image/svg+xml",
        media: "not all",
      },
      {
        url: "/favicon-holiday-dark.svg",
        sizes: "any",
        type: "image/svg+xml",
        media: "not all",
      },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: `${DATA.name} — Software Developer`,
    description: DATA.description,
    url: DATA.url,
    siteName: `${DATA.name}`,
    locale: "en_US",
    type: "website",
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
  twitter: {
    title: `${DATA.name} — Software Developer`,
    card: "summary_large_image",
  },
  verification: {
    ...(googleSiteVerification && { google: googleSiteVerification }),
    ...(bingSiteVerification && {
      other: { "msvalidate.01": bingSiteVerification },
    }),
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${DATA.url}/#person`,
  name: DATA.name,
  url: DATA.url,
  image: `${DATA.url}${DATA.avatarUrl}`,
  jobTitle: "Software Developer",
  description: DATA.description,
  email: `mailto:${DATA.contact.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kochi",
    addressRegion: "Kerala",
    addressCountry: "IN",
  },
  alumniOf: DATA.education.map((education) => ({
    "@type": "CollegeOrUniversity",
    name: education.school,
    url: education.href,
  })),
  knowsAbout: DATA.skills.map((skill) => skill.name),
  sameAs: [
    "https://github.com/RexSixT9",
    "https://linkedin.com/in/amalrxj",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${DATA.url}/#website`,
  url: DATA.url,
  name: DATA.name,
  description: DATA.description,
  inLanguage: "en",
  publisher: {
    "@id": `${DATA.url}/#person`,
  },
};

const THEME_STORAGE_KEY = "theme";
const DEFAULT_THEME = "light";
const HOLIDAY_STORAGE_KEY = "festive-mode";

// Applies the stored theme and festive mode before first paint. next-themes
// handles subsequent theme changes, but its own script is inert here to avoid
// React 19 hoisting it.
const themeScript = `(function(){function g(k){try{return localStorage.getItem(k)}catch(e){return null}}try{var t=g("${THEME_STORAGE_KEY}")||"${DEFAULT_THEME}";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";var h0=g("${HOLIDAY_STORAGE_KEY}");var n=new Date(),m=n.getMonth(),day=n.getDate();var f=h0===null?${SEASON_SCRIPT_CONDITION}:h0==="true";var l=document.querySelectorAll('link[rel="icon"]');for(var i=0;i<l.length;i++){var h=l[i].getAttribute("href")||"";if(h.indexOf("favicon-holiday-light")>-1)l[i].media=f&&!d?"all":"not all";else if(h.indexOf("favicon-holiday-dark")>-1)l[i].media=f&&d?"all":"not all";else if(h.indexOf("favicon-dark")>-1)l[i].media=d?"all":"not all";else if(h.indexOf("favicon-light")>-1)l[i].media=d?"not all":"all"}}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased relative",
          geist.variable,
          geistMono.variable
        )}
      >
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;filter:none!important;transform:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme={DEFAULT_THEME}
          storageKey={THEME_STORAGE_KEY}
        >
          <HolidayProvider>
            <ThemeFavicon />
            <TooltipProvider delayDuration={0}>
              <AmbientGrid />
              <FestiveDecor />
              <SnowfallOverlay />
              <WelcomeModal />
              <div className="relative z-10 max-w-2xl mx-auto py-12 pb-24 sm:py-24 px-6">
                <header className="mb-10 flex h-8 items-center">
                  <Link
                    href="/"
                    aria-label={`${DATA.name} home`}
                    className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Image
                      src="/brand/logo-light.png"
                      alt=""
                      width={1558}
                      height={512}
                      sizes="98px"
                      loading="eager"
                      fetchPriority="high"
                      className="h-8 w-auto dark:hidden"
                    />
                    <Image
                      src="/brand/logo-dark.png"
                      alt=""
                      width={1558}
                      height={512}
                      sizes="98px"
                      loading="eager"
                      fetchPriority="high"
                      className="hidden h-8 w-auto dark:block"
                    />
                  </Link>
                </header>
                {children}
              </div>
              <Navbar />
            </TooltipProvider>
          </HolidayProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
