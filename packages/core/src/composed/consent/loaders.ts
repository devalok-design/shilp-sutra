// @server-safe
/**
 * Built-in consent loaders: Google Tag Manager, gtag.js (GA4) and PostHog.
 *
 * Each returns a `ConsentLoader` for `createConsentEngine({ loaders })`. None
 * of them does anything at import or construction; the engine calls `load()`
 * only after the visitor allowed the categories the loader needs.
 */
import type { ConsentChoice, ConsentLoader } from './engine'

/** Cookies GA4 leaves behind (measured on devalok.in, 2026-11-19), plus names the same tags use. */
const GOOGLE_ANALYTICS_COOKIES = /^(_ga|_gid|_gat)/i
/** Google Ads conversion linker. */
const GOOGLE_ADS_COOKIES = /^(_gcl)/i
/**
 * Every cookie, localStorage and sessionStorage key PostHog writes:
 * `ph_<token>_posthog` (cookie and storage), `__ph_opt_in_out_<token>` (written
 * by opt-out itself) and the unprefixed `session_registered_properties`.
 */
const POSTHOG_STORAGE_KEYS = /^(ph_|__ph_|session_registered_properties)/i

// ── Google Tag Manager ──────────────────────────────────────────────────────

export interface GtmLoaderOptions {
  /** Container id, e.g. `"GTM-XXXXXXX"`. */
  containerId: string
  /**
   * Set `true` ONLY once every tag in the container has a consent requirement
   * (Advanced Settings > Consent Settings > "Require additional consent":
   * `analytics_storage` on GA4 tags, `ad_storage` on marketing tags) and you
   * have checked in Tag Assistant that each is blocked without it.
   *
   * - `false` (default, safe): the container loads only when BOTH Analytics and
   *   Marketing are granted, because a Custom HTML tag ignores Consent Mode and
   *   GA4 still sends cookieless pings while denied.
   * - `true`: the container loads for EITHER category and GTM holds back what
   *   was not allowed. This is devalok.in's `GTM_CHECKS`.
   */
  containerGatesTags?: boolean
  /** Script origin, for a first-party GTM proxy. Default `"https://www.googletagmanager.com"`. */
  origin?: string
}

export function gtmLoader({
  containerId,
  containerGatesTags = false,
  origin = 'https://www.googletagmanager.com',
}: GtmLoaderOptions): ConsentLoader {
  if (!/^GTM-[A-Z0-9]+$/.test(containerId)) {
    throw new Error(`[shilp-sutra/consent] gtmLoader: "${containerId}" is not a GTM container id`)
  }
  return {
    id: 'gtm',
    categories: ['analytics', 'marketing'],
    when: (c: ConsentChoice) => (containerGatesTags ? c.analytics || c.marketing : c.analytics && c.marketing),
    load({ window: w, injectScript }) {
      const win = w as Window & { dataLayer?: unknown[] }
      win.dataLayer = win.dataLayer || []
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
      injectScript(`${origin}/gtm.js?id=${encodeURIComponent(containerId)}`)
    },
    forget: { analytics: GOOGLE_ANALYTICS_COOKIES, marketing: GOOGLE_ADS_COOKIES },
  }
}

// ── gtag.js (GA4 direct) ────────────────────────────────────────────────────

export interface GtagLoaderOptions {
  /** GA4 measurement id, e.g. `"G-XXXXXXXXXX"`. */
  measurementId: string
  /** Extra `gtag('config', id, params)` parameters. */
  config?: Record<string, unknown>
  /**
   * Override when to load. Default: Analytics granted. devalok.in's
   * pre-`GTM_CHECKS` plan paired a GTM loader (both categories) with this one
   * for Analytics alone: `when: (c) => c.analytics && !c.marketing`.
   */
  when?: (choice: ConsentChoice) => boolean
  /** Script origin. Default `"https://www.googletagmanager.com"`. */
  origin?: string
}

export function gtagLoader({
  measurementId,
  config,
  when,
  origin = 'https://www.googletagmanager.com',
}: GtagLoaderOptions): ConsentLoader {
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) {
    throw new Error(`[shilp-sutra/consent] gtagLoader: "${measurementId}" is not a GA4 measurement id`)
  }
  return {
    id: 'gtag',
    categories: ['analytics'],
    when,
    load({ gtag, injectScript }) {
      gtag('js', new Date())
      if (config) gtag('config', measurementId, config)
      else gtag('config', measurementId)
      injectScript(`${origin}/gtag/js?id=${encodeURIComponent(measurementId)}`)
    },
    forget: { analytics: GOOGLE_ANALYTICS_COOKIES },
  }
}

// ── PostHog ─────────────────────────────────────────────────────────────────

/** The slice of the posthog-js client the loader uses. */
export interface PostHogLike {
  init: (apiKey: string, config?: Record<string, unknown>) => unknown
  opt_in_capturing: () => void
  opt_out_capturing: () => void
  startSessionRecording?: () => void
  stopSessionRecording?: () => void
}

export interface PostHogLoaderOptions {
  /** Project API key (`phc_…`). Public by design. */
  apiKey: string
  /**
   * Returns the posthog-js client. Keep it a dynamic import so the library is
   * not even downloaded before consent:
   * `load: () => import('posthog-js').then((m) => m.default)`.
   * posthog-js is NOT a dependency of Shilp Sutra; the site installs it.
   */
  client: () => PostHogLike | Promise<PostHogLike>
  /** Passed to `posthog.init`. `disable_session_recording` is always forced to `true`; use `sessionRecording`. */
  config?: Record<string, unknown>
  /** Start session recording once Analytics is granted. Default `false`. */
  sessionRecording?: boolean
  /** Receives the initialised client, e.g. to hand it to `PostHogProvider`. */
  onLoaded?: (client: PostHogLike) => void
}

/**
 * PostHog under Analytics. Initialised only after Analytics is granted, with
 * session recording disabled at init and started explicitly afterwards (only
 * when `sessionRecording` is set). Capturing is opted in on load and opted out
 * before the reload a withdrawal causes.
 */
export function posthogLoader({
  apiKey,
  client,
  config,
  sessionRecording = false,
  onLoaded,
}: PostHogLoaderOptions): ConsentLoader {
  let instance: PostHogLike | null = null
  return {
    id: 'posthog',
    categories: ['analytics'],
    async load() {
      const ph = await client()
      ph.init(apiKey, { ...config, disable_session_recording: true })
      ph.opt_in_capturing()
      if (sessionRecording) {
        if (!ph.startSessionRecording) {
          throw new Error('[shilp-sutra/consent] posthogLoader: client has no startSessionRecording()')
        }
        ph.startSessionRecording()
      }
      instance = ph
      onLoaded?.(ph)
    },
    withdraw() {
      if (!instance) return
      instance.stopSessionRecording?.()
      instance.opt_out_capturing()
    },
    forget: { analytics: POSTHOG_STORAGE_KEYS },
  }
}
