import { describe, expect, it } from 'vitest'

import {
  CONSENT_MAX_AGE_SECONDS,
  consentModeState,
  parseConsentCookie,
  serializeConsentCookie,
} from '../engine'

describe('parseConsentCookie', () => {
  it('reads devalok.in’s format', () => {
    expect(parseConsentCookie('dv_consent=1.a1.m0.1764000000')).toEqual({
      version: 1,
      analytics: true,
      marketing: false,
      timestamp: 1764000000,
    })
  })

  it('finds the cookie among others', () => {
    expect(parseConsentCookie('_ga=GA1.1.2; dv_consent=1.a0.m1.5; theme=dark')).toMatchObject({
      analytics: false,
      marketing: true,
    })
  })

  it('returns null with no cookie', () => {
    expect(parseConsentCookie('')).toBeNull()
    expect(parseConsentCookie('_ga=1')).toBeNull()
  })

  it('returns null for an old (or newer) version — ask again', () => {
    expect(parseConsentCookie('dv_consent=1.a1.m1.5', { version: 2 })).toBeNull()
    expect(parseConsentCookie('dv_consent=3.a1.m1.5', { version: 2 })).toBeNull()
    expect(parseConsentCookie('dv_consent=2.a1.m1.5', { version: 2 })).toMatchObject({ version: 2 })
  })

  it.each([
    'dv_consent=1.a2.m0.5',
    'dv_consent=1.a1.m0',
    'dv_consent=1.a1.m0.',
    'dv_consent=1.a1.m0.abc',
    'dv_consent=x.a1.m0.5',
    'dv_consent=1.m0.a1.5',
    'dv_consent=1.a1.m0.5.extra',
    'dv_consent=',
    'dv_consent=true',
  ])('returns null for a malformed value: %s', (cookie) => {
    expect(parseConsentCookie(cookie)).toBeNull()
  })

  it('does not match a cookie whose name merely ends in the name', () => {
    expect(parseConsentCookie('xdv_consent=1.a1.m1.5')).toBeNull()
  })

  it('takes the latest valid record when a host-only and a shared cookie coexist', () => {
    expect(parseConsentCookie('dv_consent=1.a1.m1.100; dv_consent=1.a0.m0.200')).toMatchObject({
      analytics: false,
      timestamp: 200,
    })
    expect(parseConsentCookie('dv_consent=1.a0.m0.300; dv_consent=1.a1.m1.200')).toMatchObject({
      analytics: false,
      timestamp: 300,
    })
  })

  it('skips an invalid duplicate and uses the valid one', () => {
    expect(parseConsentCookie('dv_consent=garbage; dv_consent=1.a1.m0.5')).toMatchObject({ analytics: true })
  })

  it('honours a custom cookie name', () => {
    expect(parseConsentCookie('my_c=1.a1.m1.5', { cookieName: 'my_c' })).not.toBeNull()
    expect(parseConsentCookie('dv_consent=1.a1.m1.5', { cookieName: 'my_c' })).toBeNull()
  })
})

describe('serializeConsentCookie', () => {
  const now = 1_764_000_000_999

  it('writes devalok.in’s exact format, host-only (no Domain), Secure on https', () => {
    expect(serializeConsentCookie({ analytics: true, marketing: false }, { protocol: 'https:', now })).toBe(
      `dv_consent=1.a1.m0.1764000000; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax; Secure`,
    )
  })

  it('is not Secure on http', () => {
    expect(serializeConsentCookie({ analytics: false, marketing: true }, { protocol: 'http:', now })).toBe(
      'dv_consent=1.a0.m1.1764000000; Max-Age=15552000; Path=/; SameSite=Lax',
    )
  })

  it('carries the configured version, and round-trips', () => {
    const raw = serializeConsentCookie(
      { analytics: true, marketing: true },
      { protocol: 'https:', now, version: 4 },
    )
    expect(raw.startsWith('dv_consent=4.a1.m1.')).toBe(true)
    expect(parseConsentCookie(raw.split(';')[0], { version: 4 })).toEqual({
      version: 4,
      analytics: true,
      marketing: true,
      timestamp: 1764000000,
    })
  })

  it('180 days', () => {
    expect(CONSENT_MAX_AGE_SECONDS).toBe(180 * 24 * 60 * 60)
  })
})

describe('consentModeState', () => {
  it('maps Analytics to analytics_storage and Marketing to the three ad signals', () => {
    expect(consentModeState({ analytics: true, marketing: false })).toEqual({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
    expect(consentModeState({ analytics: false, marketing: true })).toEqual({
      analytics_storage: 'denied',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    })
  })
})
