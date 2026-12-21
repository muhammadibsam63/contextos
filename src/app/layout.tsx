import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://contextos-six.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "CONTEXTOS® — The context layer of the internet",
    template: "%s · CONTEXTOS®",
  },
  description:
    "CONTEXTOS is permission-controlled context infrastructure. Connect your digital world through one intelligent, secure and auditable context layer.",
  applicationName: "CONTEXTOS",
  keywords: ["context infrastructure", "knowledge graph", "AI retrieval", "permissions", "developer API"],
  openGraph: {
    title: "CONTEXTOS® — The context layer of the internet",
    description:
      "Permission-controlled context infrastructure for applications that need to understand their user.",
    type: "website",
    url: appUrl,
    siteName: "CONTEXTOS",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=Inter:wght@300..600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@300..600&family=Playfair+Display:ital,wght@0,400..700;1,400..700&family=Space+Grotesk:wght@300..700&family=Syne:wght@400..800&display=swap"
        />
        {/* Clash Display, Satoshi and General Sans are served by Fontshare. They are
            progressive enhancements: the Google families and system stacks are the fallbacks. */}
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f%5B%5D=clash-display@400,500,600,700&f%5B%5D=satoshi@400,500,700&f%5B%5D=general-sans@400,500,600&display=swap"
        />
      </head>
      <body className="min-h-dvh bg-bg text-primary antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink"
        >
          Skip to content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
