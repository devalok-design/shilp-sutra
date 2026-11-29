/**
 * Cookie consent: a framework-free engine plus a React provider, banner and
 * preferences dialog.
 *
 * import { ConsentProvider, useConsent, gtmLoader } from '@devalok/shilp-sutra/composed/consent'
 *
 * The engine alone, with no React, is `@devalok/shilp-sutra/composed/consent/engine`.
 */
export type { ConsentBannerProps } from './consent-banner'
export { ConsentBanner } from './consent-banner'
export type { ConsentContextValue } from './consent-context'
export { useConsent, useConsentPreferences } from './consent-context'
export type { ConsentPreferencesProps } from './consent-preferences'
export { ConsentPreferences } from './consent-preferences'
export type { ConsentProviderProps } from './consent-provider'
export { ConsentProvider } from './consent-provider'
export type { ConsentCategoryCopy, ConsentCategoryCopyMap, ConsentCopy } from './copy'
export { DEFAULT_CONSENT_COPY, DEVALOK_IN_CATEGORY_COPY, POSTHOG_CATEGORY_COPY_PLACEHOLDER } from './copy'
export type {
  ConsentCategory,
  ConsentChoice,
  ConsentEngine,
  ConsentEngineOptions,
  ConsentEnvironment,
  ConsentLoader,
  ConsentLoaderContext,
  ConsentRecord,
  ConsentSaveResult,
  ConsentState,
  ConsentStatus,
} from './engine'
export {
  CONSENT_CATEGORIES,
  CONSENT_COOKIE_NAME,
  CONSENT_MAX_AGE_SECONDS,
  CONSENT_OPEN_EVENT,
  CONSENT_SHARED_DOMAIN,
  CONSENT_VERSION,
  consentCookieDomain,
  consentModeState,
  createConsentEngine,
  openConsentPreferences,
  parseConsentCookie,
  serializeConsentCookie,
} from './engine'
export type { GtagLoaderOptions, GtmLoaderOptions, PostHogLike, PostHogLoaderOptions } from './loaders'
export { gtagLoader, gtmLoader, posthogLoader } from './loaders'
