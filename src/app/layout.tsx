import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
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
  title: "ToolBox Pro - Free Online Tools for Everyone",
  description: "Access powerful, free online tools for development, design, security, and productivity. URL shortener, QR code generator, password generator, text tools, color palette generator and more. No signup required.",
  keywords: "online tools, free tools, URL shortener, QR code generator, password generator, text tools, color palette, web tools, developer tools, design tools",
  authors: [{ name: "ToolBox Pro" }],
  creator: "ToolBox Pro",
  publisher: "ToolBox Pro",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://toolboxpro.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "ToolBox Pro - Free Online Tools for Everyone",
    description: "Access powerful, free online tools for development, design, security, and productivity. No signup required, instant results.",
    url: 'https://toolboxpro.com',
    siteName: 'ToolBox Pro',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ToolBox Pro - Free Online Tools',
      }
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "ToolBox Pro - Free Online Tools for Everyone",
    description: "Access powerful, free online tools for development, design, security, and productivity. No signup required.",
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#3B82F6" />
        
        {/* Google Analytics */}
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-TZFNBCB9EM" />
        <Script id="google-analytics">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-TZFNBCB9EM');
          `}
        </Script>
        
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "ToolBox Pro",
              "description": "Free online tools for developers, designers, and everyone in between",
              "url": "https://toolboxpro.com",
              "applicationCategory": "UtilityApplication",
              "operatingSystem": "Any",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "featureList": [
                "URL Shortener",
                "QR Code Generator", 
                "Password Generator",
                "Text Tools",
                "Color Palette Generator",
                "Unit Converter"
              ]
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
