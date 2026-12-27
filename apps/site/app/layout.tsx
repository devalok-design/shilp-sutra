import type { Metadata, Viewport } from 'next'
import { BrandInit } from '@/components/brand-init'
import { ThemeInit } from '@/components/theme-init'
import { PostHogProvider } from '@/components/posthog-provider'
import { SHILP_SUTRA_MINOR } from '@/lib/version'
import './globals.css'

const SITE_URL = 'https://shilp-sutra.devalok.in'
const SITE_TITLE = 'Shilp Sutra: React design system by Devalok'
const SITE_DESCRIPTION =
  `Shilp Sutra is a React design system from Devalok: 120+ accessible components, Tailwind 4 and OKLCH tokens that take your brand colour. Public beta v${SHILP_SUTRA_MINOR}.`

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s · Shilp Sutra',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'Shilp Sutra',
  authors: [{ name: 'Devalok Design and Strategy Studio', url: 'https://devalok.in' }],
  creator: 'Devalok Design and Strategy Studio',
  publisher: 'Devalok Design and Strategy Studio',
  category: 'design system',
  keywords: [
    'design system',
    'react design system',
    'tailwind 4',
    'tailwindcss 4',
    'shadcn alternative',
    'radix ui',
    'oklch',
    'oklch tokens',
    'accessible components',
    'wcag aa',
    'devalok',
    'shilp-sutra',
    'rsc safe',
    'react server components',
    'next.js components',
    'framer-motion',
    'india',
    'bharat',
  ],
  // NO ROOT CANONICAL. Next inherits `alternates` into every route, so a
  // canonical here made every /components/* and /docs/* page declare the
  // home page as its canonical (found by the estate SEO study, 27 Nov 2026).
  // Each route sets its own, relative to metadataBase above.
  // Icons + apple-touch-icon are auto-discovered by Next 15 from
  // app/icon.tsx and app/apple-icon.tsx. No manual icons[] needed.
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Shilp Sutra',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'shilp-sutra. Your brand. Every component. Out of the box.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: 'Your brand. Every component. Out of the box. From Devalok.',
    creator: '@devalok_in',
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-shape="slightly-rounded" suppressHydrationWarning>
      <head>
        <BrandInit />
        <ThemeInit />
      </head>
      <body className="min-h-screen flex flex-col">
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  )
}
