// @server-safe
/**
 * Consent UI text.
 *
 * The defaults are devalok.in's banner and preferences wording, copied
 * VERBATIM from https://devalok.in/_sys/consent.js (2026-11-29). Do not edit
 * them here: the studio's copywriter owns this prose, and a change belongs on
 * devalok.in first so the two stay identical.
 *
 * What each category's vendors do is site-specific, so it is NOT a default —
 * pass it as `categoryCopy`. devalok.in's own lines are exported below for
 * devalok.in, and as a reference.
 */
import type { ConsentCategory } from './engine'

export interface ConsentCopy {
  /** Accessible name of the banner region. */
  bannerLabel: string
  /** The banner's one sentence. The policy link follows it. */
  bannerText: string
  policyLinkText: string
  rejectAll: string
  acceptAll: string
  managePreferences: string
  preferencesTitle: string
  /** The dialog's intro. The policy link follows it. */
  preferencesIntro: string
  saveChoices: string
  /** Tag on the always-on row. */
  alwaysOn: string
  /** The disclosure that reveals a row's details. */
  details: string
  /** Accessible name of that disclosure, given the category name. */
  detailsAbout: (categoryName: string) => string
  categoryNames: Record<'essential' | ConsentCategory, string>
  /** Announced politely after a choice is saved. Names only the categories the site offers. */
  savedAnnouncement: (
    choice: { analytics: boolean; marketing: boolean },
    categories: readonly ConsentCategory[],
  ) => string
}

export const DEFAULT_CONSENT_COPY: ConsentCopy = {
  bannerLabel: 'Cookie choices',
  bannerText: 'We use optional analytics and visitor insights only if you allow them.',
  policyLinkText: 'Privacy Policy',
  rejectAll: 'Reject all',
  acceptAll: 'Accept all',
  managePreferences: 'Manage preferences',
  preferencesTitle: 'Cookie preferences',
  preferencesIntro:
    'Optional cookies stay off unless you turn them on. You can change this at any time ' +
    'from Cookie settings at the foot of the page.',
  saveChoices: 'Save choices',
  alwaysOn: 'Always on',
  details: 'Details',
  detailsAbout: (name) => 'Details about ' + name,
  categoryNames: { essential: 'Essential', analytics: 'Analytics', marketing: 'Marketing' },
  savedAnnouncement: (c, categories) =>
    (
      'Cookie choices saved. ' +
      (categories.includes('analytics') ? (c.analytics ? 'Analytics on. ' : 'Analytics off. ') : '') +
      (categories.includes('marketing') ? (c.marketing ? 'Marketing on.' : 'Marketing off.') : '')
    ).trim(),
}

/** One row of the preferences dialog: a one-line summary under the name, and longer details behind a disclosure. */
export interface ConsentCategoryCopy {
  summary?: string
  details?: string
}

export type ConsentCategoryCopyMap = Partial<Record<'essential' | ConsentCategory, ConsentCategoryCopy>>

/**
 * devalok.in's per-category lines, verbatim. They name devalok.in's vendors
 * (Cloudflare, Google Analytics 4, Factors.ai): use them only on a site that
 * runs exactly those.
 */
export const DEVALOK_IN_CATEGORY_COPY: ConsentCategoryCopyMap = {
  essential: {
    summary: 'Remembers the choices you make here.',
    details:
      'One cookie on this site holds your choice. Cloudflare hosts the site and sees ' +
      'your IP address to deliver it, but sets no cookies.',
  },
  analytics: {
    summary: 'Google Analytics 4: which pages people read.',
    details:
      'Shows us which pages people read and how they found us. Google sets cookies ' +
      'and receives your IP address.',
  },
  marketing: {
    summary: 'Factors.ai: which organisations visit.',
    details:
      'Uses your IP address to work out which company a visit may come from, so we can ' +
      'see which organisations are interested in our work.',
  },
}

/**
 * PLACEHOLDER — not publishable copy. The PostHog line for the Analytics row
 * does not exist yet; the copywriter writes it. Replace before a site ships it.
 */
export const POSTHOG_CATEGORY_COPY_PLACEHOLDER: ConsentCategoryCopy = {
  summary: 'TODO(Arundhati): PostHog description',
  details: 'TODO(Arundhati): PostHog description',
}
