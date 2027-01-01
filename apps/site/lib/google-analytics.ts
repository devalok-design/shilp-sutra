import { type ConsentLoader, gtagLoader } from '@devalok/shilp-sutra/composed/consent/engine'

export type Gtag = (...args: unknown[]) => void

/**
 * Google Analytics 4, behind the same Analytics consent as PostHog.
 *
 * Only the site's own host loads it: previews and local servers would mix
 * their visits into the real numbers.
 *
 * EACH PAGE COUNTS ONCE: Google sends the first page view itself, and the site
 * sends one per client-side navigation (components/posthog-provider.tsx).
 * `send_page_view: false` is no way to send them all from here: this stream
 * ignores it (measured 31 Dec 2026), so the first page would count twice.
 * Keep Enhanced measurement's "Page changes based on browser history events"
 * off in the GA4 stream, or Google counts the navigations as well.
 */
export function googleAnalyticsLoader({
  measurementId,
  host,
  onLoaded,
}: {
  measurementId: string
  host: string
  /** Receives `gtag`, to send events with. */
  onLoaded?: (gtag: Gtag) => void
}): ConsentLoader {
  const loader = gtagLoader({
    measurementId,
    when: (choice) => choice.analytics && window.location.hostname === host,
  })
  return {
    ...loader,
    load(ctx) {
      loader.load(ctx)
      onLoaded?.(ctx.gtag)
    },
    // The page stays up for a moment before the reload a withdrawal causes.
    // This is Google's own switch to send nothing more from it.
    withdraw: ({ window: w }) => {
      ;(w as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = true
    },
  }
}
