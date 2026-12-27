'use client'

import * as React from 'react'

import type { ConsentCategoryCopyMap, ConsentCopy } from './copy'
import type { ConsentChoice, ConsentEngine, ConsentRecord, ConsentSaveResult, ConsentStatus } from './engine'

export interface ConsentContextValue {
  engine: ConsentEngine
  status: ConsentStatus
  choice: ConsentChoice
  record: ConsentRecord | null
  preferencesOpen: boolean
  save: (choice: ConsentChoice) => ConsentSaveResult
  acceptAll: () => ConsentSaveResult
  rejectAll: () => ConsentSaveResult
  openPreferences: () => void
  closePreferences: () => void
  /** Resolved UI text (defaults merged with the provider's `copy`). */
  copy: ConsentCopy
  categoryCopy: ConsentCategoryCopyMap
  policyHref?: string
  /** Announces a message in the provider's polite live region. */
  announce: (message: string) => void
}

export const ConsentContext = React.createContext<ConsentContextValue | null>(null)

/**
 * Reads consent state and actions. Must be inside `<ConsentProvider>`.
 *
 * During the server render and the first client render `status` is
 * `"pending"` and every category is `false`.
 */
export function useConsent(): ConsentContextValue {
  const ctx = React.useContext(ConsentContext)
  if (!ctx) throw new Error('useConsent must be used inside <ConsentProvider>')
  return ctx
}

/**
 * Open / close the preferences dialog from a component — e.g. a footer
 * "Cookie settings" button. Outside React, call `openConsentPreferences()` or
 * give any element `data-consent-open`.
 */
export function useConsentPreferences(): { open: () => void; close: () => void; isOpen: boolean } {
  const { openPreferences, closePreferences, preferencesOpen } = useConsent()
  return { open: openPreferences, close: closePreferences, isOpen: preferencesOpen }
}
