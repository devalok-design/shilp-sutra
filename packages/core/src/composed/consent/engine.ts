// @server-safe
/**
 * Consent engine — framework-free, SSR-safe cookie consent.
 *
 * A port of devalok.in's hand-written gate (design/system/analytics-head.html
 * in the devalok-website repo), generalised so every site built on Shilp Sutra
 * gets the hard parts right once:
 *
 * - NOTHING NON-ESSENTIAL LOADS BEFORE CONSENT. Loaders run only inside
 *   `start()` (for a stored choice) or `save()` (for a fresh one), and only
 *   when their own `when()` predicate holds for that choice.
 * - GOOGLE CONSENT MODE v2 DEFAULTS TO DENIED before any loader runs:
 *   analytics_storage follows Analytics; ad_storage, ad_user_data and
 *   ad_personalization follow Marketing.
 * - THE RECORD IS A FIRST-PARTY COOKIE in devalok.in's exact format, so the
 *   two read each other:
 *       dv_consent=<version>.a<0|1>.m<0|1>.<unix seconds>
 *   180 days (CNIL's re-ask period, same for a refusal as for a consent),
 *   Path=/, SameSite=Lax, Secure on https. A cookie rather than localStorage
 *   because it survives private mode / blocked storage, and other documents on
 *   the same site read the same value. Raising `version` makes every stored
 *   choice stop counting, so everyone is asked again.
 * - SHARED ACROSS *.devalok.in. On devalok.in or any subdomain the cookie is
 *   written with Domain=.devalok.in; anywhere else (localhost, previews, other
 *   domains) it is host-only.
 * - TAKING SOMETHING BACK RELOADS THE PAGE. A loaded script cannot be
 *   unloaded, so withdrawing a category a loaded vendor depends on deletes that
 *   category's cookies and storage keys and reloads; the reloaded page reads the
 *   new record and loads only what it allows.
 *
 * Nothing here touches `window` or `document` at import time or during
 * construction: `createConsentEngine()` is safe in a server render, and the
 * browser work starts at `start()`.
 */

// ── Types ────────────────────────────────────────────────────────────────────

/** An optional category. "Necessary" (the consent cookie itself) is always on and never stored. */
export type ConsentCategory = 'analytics' | 'marketing'

export const CONSENT_CATEGORIES: readonly ConsentCategory[] = ['analytics', 'marketing']

/** What the visitor allowed. Both default to `false`. */
export interface ConsentChoice {
  analytics: boolean
  marketing: boolean
}

/** A parsed, valid consent cookie. */
export interface ConsentRecord extends ConsentChoice {
  version: number
  /** Unix seconds when the choice was made. */
  timestamp: number
}

/**
 * - `pending` — not started yet (server render, or before the first effect).
 *   Render no banner in this state, or hydration will mismatch.
 * - `undecided` — no valid choice is stored: ask.
 * - `decided` — a valid choice is stored and has been applied.
 */
export type ConsentStatus = 'pending' | 'undecided' | 'decided'

export interface ConsentState {
  status: ConsentStatus
  /** The applied choice. All `false` until the visitor allows something. */
  choice: ConsentChoice
  /** The stored record, or `null` when there is none (or it is invalid / an old version). */
  record: ConsentRecord | null
  /** Whether the preferences dialog has been asked to open. */
  preferencesOpen: boolean
}

/** The browser surface the engine uses. Injected in tests; defaults to the globals. */
export interface ConsentEnvironment {
  window: Window
  document: Document
  /** Reloads the page. Defaults to `window.location.reload()`. */
  reload: () => void
  /** Unix milliseconds. Defaults to `Date.now()`. */
  now: () => number
}

export interface ConsentLoaderContext {
  choice: ConsentChoice
  window: Window
  document: Document
  /** Appends an async `<script>` to `<head>`. */
  injectScript: (src: string, attributes?: Record<string, string>) => HTMLScriptElement
  /** Pushes `arguments` onto `window.dataLayer`, exactly as Google's gtag stub does. */
  gtag: (...args: unknown[]) => void
}

/**
 * A third-party vendor gated by consent. A loader never runs until `when()`
 * holds for a choice the visitor actually made.
 */
export interface ConsentLoader {
  /** Unique id, e.g. `"gtm"`, `"posthog"`. */
  id: string
  /**
   * The categories this vendor collects under. Withdrawing any of them after
   * the loader ran reloads the page, because a loaded script cannot be unloaded.
   */
  categories: readonly ConsentCategory[]
  /** When to load. Defaults to: every category in `categories` is granted. */
  when?: (choice: ConsentChoice) => boolean
  /** Loads the vendor. Runs at most once per page. */
  load: (ctx: ConsentLoaderContext) => void | Promise<void>
  /** Best-effort stop, called just before the reload that a withdrawal causes. */
  withdraw?: (ctx: ConsentLoaderContext) => void
  /** Cookie and storage-key patterns this vendor leaves behind, per category. Cleared when that category is denied. */
  forget?: Partial<Record<ConsentCategory, RegExp>>
}

export interface ConsentEngineOptions {
  /** Raise to ask everyone again. Default `1`, matching devalok.in. */
  version?: number
  /** Default `"dv_consent"`, matching devalok.in. */
  cookieName?: string
  /**
   * Registrable domain the choice is shared across. When the page's host is
   * this domain or a subdomain of it, the cookie is written with
   * `Domain=.<sharedDomain>`; otherwise host-only. `null` = always host-only.
   * Default `"devalok.in"`.
   */
  sharedDomain?: string | null
  /** Vendors gated by consent. */
  loaders?: readonly ConsentLoader[]
  /** Set Google Consent Mode v2 defaults (denied) and updates on `window.dataLayer`. Default `true`. */
  googleConsentMode?: boolean
  /** Extra cookie / storage-key patterns to clear per category, beyond the loaders' own. */
  forget?: Partial<Record<ConsentCategory, RegExp>>
  /**
   * Called when a loader throws or rejects (a blocked vendor script, a bad
   * key). Default: `console.error`. The engine does not retry.
   */
  onLoaderError?: (error: unknown, loader: ConsentLoader) => void
  /** Browser surface override, for tests. */
  environment?: () => ConsentEnvironment
}

export interface ConsentSaveResult {
  /** `true` when the page is about to reload to unload a withdrawn vendor. */
  reloading: boolean
}

export interface ConsentEngine {
  /** Reads the cookie, sets Consent Mode defaults and runs loaders for a stored choice. Browser only; idempotent. */
  start(): ConsentState
  getState(): ConsentState
  /** For `useSyncExternalStore`'s server snapshot: always the `pending` state. */
  getServerState(): ConsentState
  subscribe(listener: () => void): () => void
  /** Stores a choice and applies it. Returns whether the page is reloading. */
  save(choice: ConsentChoice): ConsentSaveResult
  acceptAll(): ConsentSaveResult
  rejectAll(): ConsentSaveResult
  openPreferences(): void
  closePreferences(): void
  readonly options: Readonly<Required<Pick<ConsentEngineOptions, 'version' | 'cookieName'>>> & {
    sharedDomain: string | null
  }
}

// ── Cookie format (pure functions) ──────────────────────────────────────────

export const CONSENT_COOKIE_NAME = 'dv_consent'
export const CONSENT_VERSION = 1
/** 180 days. */
export const CONSENT_MAX_AGE_SECONDS = 15552000
export const CONSENT_SHARED_DOMAIN = 'devalok.in'

const NONE: ConsentChoice = Object.freeze({ analytics: false, marketing: false }) as ConsentChoice
const ALL: ConsentChoice = Object.freeze({ analytics: true, marketing: true }) as ConsentChoice

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Parses `document.cookie` for a valid consent record of `version`.
 *
 * Returns `null` for no cookie, a malformed value, or another version — each
 * of which means "ask again". When several cookies of the name are present (a
 * host-only one and a `.devalok.in` one), the valid record with the latest
 * timestamp wins.
 */
export function parseConsentCookie(
  cookieString: string,
  { version = CONSENT_VERSION, cookieName = CONSENT_COOKIE_NAME }: { version?: number; cookieName?: string } = {},
): ConsentRecord | null {
  const re = new RegExp(`(?:^|;\\s*)${escapeRegExp(cookieName)}=([^;]*)`, 'g')
  let best: ConsentRecord | null = null
  for (const match of cookieString.matchAll(re)) {
    const m = /^(\d+)\.a([01])\.m([01])\.(\d+)$/.exec(match[1].trim())
    if (!m || Number(m[1]) !== version) continue
    const record: ConsentRecord = {
      version,
      analytics: m[2] === '1',
      marketing: m[3] === '1',
      timestamp: Number(m[4]),
    }
    if (!best || record.timestamp > best.timestamp) best = record
  }
  return best
}

/**
 * The `Domain` attribute for `hostname`: `.<sharedDomain>` when the host is
 * that domain or a subdomain of it, otherwise `null` (host-only).
 */
export function consentCookieDomain(hostname: string, sharedDomain: string | null = CONSENT_SHARED_DOMAIN): string | null {
  if (!sharedDomain) return null
  const host = hostname.toLowerCase().replace(/\.$/, '')
  const shared = sharedDomain.toLowerCase().replace(/^\./, '')
  return host === shared || host.endsWith('.' + shared) ? '.' + shared : null
}

/** The `Set-Cookie`-style string `document.cookie` is assigned to store `choice`. */
export function serializeConsentCookie(
  choice: ConsentChoice,
  {
    version = CONSENT_VERSION,
    cookieName = CONSENT_COOKIE_NAME,
    hostname,
    protocol,
    sharedDomain = CONSENT_SHARED_DOMAIN,
    now,
  }: {
    version?: number
    cookieName?: string
    hostname: string
    protocol: string
    sharedDomain?: string | null
    /** Unix milliseconds. */
    now: number
  },
): string {
  const domain = consentCookieDomain(hostname, sharedDomain)
  return (
    `${cookieName}=${version}.a${choice.analytics ? 1 : 0}.m${choice.marketing ? 1 : 0}.${Math.floor(now / 1000)}` +
    `; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax` +
    (domain ? `; Domain=${domain}` : '') +
    (protocol === 'https:' ? '; Secure' : '')
  )
}

/** Google Consent Mode v2 values for a choice. */
export function consentModeState(choice: ConsentChoice): Record<string, 'granted' | 'denied'> {
  const g = (on: boolean) => (on ? 'granted' : 'denied') as 'granted' | 'denied'
  return {
    analytics_storage: g(choice.analytics),
    ad_storage: g(choice.marketing),
    ad_user_data: g(choice.marketing),
    ad_personalization: g(choice.marketing),
  }
}

// ── Preferences-open signal (works across module copies) ────────────────────

/** Window event that asks the mounted consent UI to open its preferences dialog. */
export const CONSENT_OPEN_EVENT = 'shilp-sutra:consent-open'

/**
 * Opens the cookie preferences dialog from anywhere — a footer "Cookie
 * settings" link, a menu item. No-op on the server. A `[data-consent-open]`
 * element does the same without any code.
 */
export function openConsentPreferences(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT))
}

// ── Engine ──────────────────────────────────────────────────────────────────

function browserEnvironment(): ConsentEnvironment {
  return {
    window,
    document,
    reload: () => window.location.reload(),
    now: () => Date.now(),
  }
}

function loaderWants(loader: ConsentLoader, choice: ConsentChoice): boolean {
  if (loader.when) return loader.when(choice)
  return loader.categories.every((c) => choice[c])
}

function normalise(choice: ConsentChoice): ConsentChoice {
  return { analytics: !!choice.analytics, marketing: !!choice.marketing }
}

/**
 * Creates a consent engine. Safe to call during a server render — no browser
 * API is touched until `start()`.
 */
export function createConsentEngine(options: ConsentEngineOptions = {}): ConsentEngine {
  const version = options.version ?? CONSENT_VERSION
  const cookieName = options.cookieName ?? CONSENT_COOKIE_NAME
  const sharedDomain = options.sharedDomain === undefined ? CONSENT_SHARED_DOMAIN : options.sharedDomain
  const loaders = options.loaders ?? []
  const googleConsentMode = options.googleConsentMode ?? true
  const getEnv = options.environment ?? browserEnvironment
  const onLoaderError =
    options.onLoaderError ??
    ((error: unknown, loader: ConsentLoader) => {
      console.error(`[shilp-sutra/consent] loader "${loader.id}" failed`, error)
    })

  const ids = new Set<string>()
  for (const l of loaders) {
    if (ids.has(l.id)) throw new Error(`[shilp-sutra/consent] duplicate loader id "${l.id}"`)
    ids.add(l.id)
  }

  const pendingState: ConsentState = Object.freeze({
    status: 'pending',
    choice: NONE,
    record: null,
    preferencesOpen: false,
  }) as ConsentState

  let env: ConsentEnvironment | null = null
  let state: ConsentState = pendingState
  const listeners = new Set<() => void>()
  /** Loader id → the choice active when it loaded. */
  const loaded = new Map<string, ConsentChoice>()

  function setState(next: Partial<ConsentState>) {
    state = { ...state, ...next }
    listeners.forEach((l) => l())
  }

  function requireEnv(): ConsentEnvironment {
    if (!env) throw new Error('[shilp-sutra/consent] call start() in the browser before save()')
    return env
  }

  function gtag(..._args: unknown[]) {
    const w = requireEnv().window as Window & { dataLayer?: unknown[] }
    w.dataLayer = w.dataLayer || []
    // Google's own stub pushes the `arguments` object, not an array; gtag.js
    // only recognises the former.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments)
  }

  function injectScript(src: string, attributes: Record<string, string> = {}): HTMLScriptElement {
    const { document: d } = requireEnv()
    const s = d.createElement('script')
    s.async = true
    s.src = src
    for (const [k, v] of Object.entries(attributes)) s.setAttribute(k, v)
    d.head.appendChild(s)
    return s
  }

  function context(choice: ConsentChoice): ConsentLoaderContext {
    const e = requireEnv()
    return { choice, window: e.window, document: e.document, injectScript, gtag }
  }

  function signal(choice: ConsentChoice) {
    if (!googleConsentMode) return
    gtag('consent', 'update', consentModeState(choice))
    const w = requireEnv().window as Window & { dataLayer?: unknown[] }
    w.dataLayer!.push({
      event: 'dv_consent',
      dv_analytics: choice.analytics ? 'granted' : 'denied',
      dv_marketing: choice.marketing ? 'granted' : 'denied',
    })
  }

  function runLoaders(choice: ConsentChoice) {
    for (const loader of loaders) {
      if (loaded.has(loader.id) || !loaderWants(loader, choice)) continue
      loaded.set(loader.id, choice)
      try {
        const result = loader.load(context(choice))
        if (result && typeof (result as Promise<void>).then === 'function') {
          ;(result as Promise<void>).then(undefined, (err) => onLoaderError(err, loader))
        }
      } catch (err) {
        onLoaderError(err, loader)
      }
    }
  }

  function forgetPatterns(category: ConsentCategory): RegExp[] {
    const out: RegExp[] = []
    for (const l of loaders) if (l.forget?.[category]) out.push(l.forget[category]!)
    if (options.forget?.[category]) out.push(options.forget[category]!)
    return out
  }

  /** Deletes cookies and storage keys of every denied category, on the host and every parent domain. */
  function forget(choice: ConsentChoice) {
    const { window: w, document: d } = requireEnv()
    const patterns = CONSENT_CATEGORIES.filter((c) => !choice[c]).flatMap(forgetPatterns)
    if (!patterns.length) return
    const matches = (name: string) => patterns.some((p) => {
      p.lastIndex = 0
      return p.test(name)
    })

    const host = w.location.hostname.split('.')
    for (const part of d.cookie.split(';')) {
      const name = part.split('=')[0].trim()
      if (!name || name === cookieName || !matches(name)) continue
      const gone = `${name}=; Max-Age=0; Path=/`
      d.cookie = gone
      for (let k = 0; k < host.length - 1; k++) d.cookie = `${gone}; Domain=.${host.slice(k).join('.')}`
    }

    for (const area of ['localStorage', 'sessionStorage'] as const) {
      let store: Storage | null = null
      // Blocked storage throws on access; then nothing was ever written to it.
      try {
        store = w[area]
      } catch {
        store = null
      }
      if (!store) continue
      for (let i = store.length - 1; i >= 0; i--) {
        const key = store.key(i)
        if (key !== null && matches(key)) store.removeItem(key)
      }
    }
  }

  function write(choice: ConsentChoice) {
    const { window: w, document: d, now } = requireEnv()
    const domain = consentCookieDomain(w.location.hostname, sharedDomain)
    // A host-only cookie of the same name would shadow the shared one on
    // readers that take the first match (devalok.in's gate does), so it goes.
    if (domain) d.cookie = `${cookieName}=; Max-Age=0; Path=/`
    d.cookie = serializeConsentCookie(choice, {
      version,
      cookieName,
      hostname: w.location.hostname,
      protocol: w.location.protocol,
      sharedDomain,
      now: now(),
    })
  }

  function start(): ConsentState {
    if (env) return state
    env = getEnv()
    if (googleConsentMode) gtag('consent', 'default', consentModeState(NONE))
    const record = parseConsentCookie(env.document.cookie, { version, cookieName })
    if (!record) {
      setState({ status: 'undecided', choice: NONE, record: null })
      return state
    }
    const choice = normalise(record)
    if (choice.analytics || choice.marketing) signal(choice)
    runLoaders(choice)
    setState({ status: 'decided', choice, record })
    return state
  }

  function save(input: ConsentChoice): ConsentSaveResult {
    const e = requireEnv()
    const choice = normalise(input)
    write(choice)
    forget(choice)

    const mustReload = [...loaded].some(([id, was]) => {
      const loader = loaders.find((l) => l.id === id)!
      if (!loaderWants(loader, choice)) return true
      return loader.categories.some((c) => was[c] && !choice[c])
    })

    const record = parseConsentCookie(e.document.cookie, { version, cookieName })

    if (mustReload) {
      if (googleConsentMode) gtag('consent', 'update', consentModeState(choice))
      for (const [id] of loaded) {
        const loader = loaders.find((l) => l.id === id)!
        try {
          loader.withdraw?.(context(choice))
        } catch (err) {
          onLoaderError(err, loader)
        }
      }
      setState({ status: 'decided', choice, record, preferencesOpen: false })
      e.reload()
      return { reloading: true }
    }

    signal(choice)
    runLoaders(choice)
    setState({ status: 'decided', choice, record, preferencesOpen: false })
    return { reloading: false }
  }

  return {
    start,
    getState: () => state,
    getServerState: () => pendingState,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    save,
    acceptAll: () => save(ALL),
    rejectAll: () => save(NONE),
    openPreferences() {
      if (!state.preferencesOpen) setState({ preferencesOpen: true })
    },
    closePreferences() {
      if (state.preferencesOpen) setState({ preferencesOpen: false })
    },
    options: { version, cookieName, sharedDomain },
  }
}

// The built-in loaders ride the same entry, so a site without React gets the
// whole headless surface from `@devalok/shilp-sutra/composed/consent/engine`.
export type { GtagLoaderOptions, GtmLoaderOptions, PostHogLike, PostHogLoaderOptions } from './loaders'
export { gtagLoader, gtmLoader, posthogLoader } from './loaders'
