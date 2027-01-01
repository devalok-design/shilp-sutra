'use client'

/**
 * PostHog and Google Analytics 4 for the marketing site, behind cookie consent.
 *
 * NOTHING LOADS BEFORE CONSENT: posthog-js is a dynamic import inside the
 * consent engine's PostHog loader, which runs only after the visitor allows
 * Analytics (banner, or "Cookie settings" in the footer). Before that there is
 * no PostHog script, request, cookie or storage key. Withdrawing Analytics
 * makes the engine clear PostHog's cookies and storage, opt out and reload.
 *
 * Google Analytics waits for the same choice (lib/google-analytics.ts).
 *
 * INERT UNTIL CONFIGURED: if `NEXT_PUBLIC_POSTHOG_KEY` is unset there is no
 * loader, so posthog-js is never fetched. Once loaded, autocapture records
 * CTA / install-command clicks; pageviews are captured manually on App-Router
 * route changes below. `NEXT_PUBLIC_GA_MEASUREMENT_ID` works the same way.
 */

import { Suspense, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { PostHog } from 'posthog-js'
import { ConsentProvider, posthogLoader } from '@devalok/shilp-sutra/composed/consent'
import { setAnalyticsClient } from '@/lib/analytics'
import { type Gtag, googleAnalyticsLoader } from '@/lib/google-analytics'
import { SITE_HOST } from '@/lib/site-url'

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
// Ingestion proxied first-party via f.devalok.in (shared Devalok EU proxy) to survive
// adblockers. Override with NEXT_PUBLIC_POSTHOG_HOST. ui_host below points at the real
// EU app (the proxy fronts ingestion, not the toolbar/replay app).
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://f.devalok.in'
const UI_HOST = 'https://eu.posthog.com'
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

/** The current page's path and query. Changes once per navigation. */
function usePagePath() {
  const pathname = usePathname()
  const query = useSearchParams()?.toString()
  return query ? `${pathname}?${query}` : pathname
}

function PostHogPageView({ client }: { client: PostHog }) {
  const path = usePagePath()

  useEffect(() => {
    if (path) client.capture('$pageview', { $current_url: window.origin + path })
  }, [client, path])

  return null
}

/** Google sends the page it loads on; this sends the ones after it. */
function GooglePageView({ gtag }: { gtag: Gtag }) {
  const path = usePagePath()
  const counted = useRef(path)

  useEffect(() => {
    if (!path || path === counted.current) return
    counted.current = path
    gtag('event', 'page_view', { page_location: window.origin + path })
  }, [gtag, path])

  return null
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [client, setClient] = useState<PostHog | null>(null)
  const [gtag, setGtag] = useState<Gtag | null>(null)

  // ConsentProvider reads its options once, on the first render.
  const [options] = useState(() => ({
    // Raise when a tool is added, so that everyone is asked again: a yes to the
    // tools named before does not cover a new one. 2 added Google Analytics.
    version: 2,
    loaders: [
      ...(KEY
        ? [
            posthogLoader({
              apiKey: KEY,
              client: () => import('posthog-js').then((m) => m.default),
              config: {
                api_host: HOST,
                ui_host: UI_HOST,
                capture_pageview: false, // captured manually on route change
                capture_pageleave: true,
              },
              // Recording is on at project level; keep it, now only after consent.
              sessionRecording: true,
              onLoaded: (ph) => {
                setAnalyticsClient(ph as PostHog)
                setClient(ph as PostHog)
              },
            }),
          ]
        : []),
      ...(GA_MEASUREMENT_ID
        ? [
            googleAnalyticsLoader({
              measurementId: GA_MEASUREMENT_ID,
              host: SITE_HOST,
              onLoaded: (g) => setGtag(() => g),
            }),
          ]
        : []),
    ],
  }))

  return (
    // Analytics is the only category offered: the site runs no marketing tools.
    // Its row names the tools only; the description is the copywriter's to write.
    <ConsentProvider options={options} categoryCopy={{ analytics: { summary: 'PostHog and Google Analytics 4' } }}>
      {client && (
        <Suspense fallback={null}>
          <PostHogPageView client={client} />
        </Suspense>
      )}
      {gtag && (
        <Suspense fallback={null}>
          <GooglePageView gtag={gtag} />
        </Suspense>
      )}
      {children}
    </ConsentProvider>
  )
}
