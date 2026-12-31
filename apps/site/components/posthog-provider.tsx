'use client'

/**
 * PostHog analytics for the marketing site, behind cookie consent.
 *
 * NOTHING LOADS BEFORE CONSENT: posthog-js is a dynamic import inside the
 * consent engine's PostHog loader, which runs only after the visitor allows
 * Analytics (banner, or "Cookie settings" in the footer). Before that there is
 * no PostHog script, request, cookie or storage key. Withdrawing Analytics
 * makes the engine clear PostHog's cookies and storage, opt out and reload.
 *
 * INERT UNTIL CONFIGURED: if `NEXT_PUBLIC_POSTHOG_KEY` is unset there is no
 * loader, so posthog-js is never fetched. Once loaded, autocapture records
 * CTA / install-command clicks; pageviews are captured manually on App-Router
 * route changes below.
 */

import { Suspense, useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { PostHog } from 'posthog-js'
import { ConsentProvider, posthogLoader } from '@devalok/shilp-sutra/composed/consent'
import { setAnalyticsClient } from '@/lib/analytics'

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
// Ingestion proxied first-party via f.devalok.in (shared Devalok EU proxy) to survive
// adblockers. Override with NEXT_PUBLIC_POSTHOG_HOST. ui_host below points at the real
// EU app (the proxy fronts ingestion, not the toolbar/replay app).
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://f.devalok.in'
const UI_HOST = 'https://eu.posthog.com'

function PostHogPageView({ client }: { client: PostHog }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!pathname) return
    let url = window.origin + pathname
    const qs = searchParams?.toString()
    if (qs) url += `?${qs}`
    client.capture('$pageview', { $current_url: url })
  }, [client, pathname, searchParams])

  return null
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [client, setClient] = useState<PostHog | null>(null)
  // The phone view of an example is a page inside a page: the visitor chooses
  // in the outer one, and one visit must not be counted twice.
  const framed = usePathname()?.startsWith('/frame/') ?? false

  // ConsentProvider reads its options once, on the first render.
  const [options] = useState(() => ({
    // No Google tags on this site, so no Consent Mode defaults to push.
    googleConsentMode: false,
    loaders: KEY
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
      : [],
  }))

  if (framed) return <>{children}</>
  return (
    // Analytics is the only category offered: the site runs no marketing tools.
    // Its row names the tool only; the description is the copywriter's to write.
    <ConsentProvider options={options} categoryCopy={{ analytics: { summary: 'PostHog' } }}>
      {client && (
        <Suspense fallback={null}>
          <PostHogPageView client={client} />
        </Suspense>
      )}
      {children}
    </ConsentProvider>
  )
}
