import type { PostHog } from 'posthog-js'

// Set by the consent-gated PostHog loader (components/posthog-provider.tsx) once
// the visitor allows Analytics. posthog-js is never imported here, so it is not
// in the page bundle before consent.
let client: PostHog | null = null

export function setAnalyticsClient(ph: PostHog): void {
  client = ph
}

/**
 * Fire a named product-analytics event.
 *
 * No-op until PostHog is loaded — during SSR, before the visitor allows
 * Analytics, after they refuse it, or in any environment where
 * `NEXT_PUBLIC_POSTHOG_KEY` is unset (there is no loader). Call sites never
 * need to guard themselves.
 *
 * These are the site's *named* conversion events. Pageviews/pageleaves come
 * from the provider; incidental clicks come from autocapture. Use `track` only
 * for funnel-meaningful actions (install-command copy, primary CTAs, outbound).
 */
export function track(event: string, props?: Record<string, unknown>): void {
  if (!client) return
  client.capture(event, props)
}
