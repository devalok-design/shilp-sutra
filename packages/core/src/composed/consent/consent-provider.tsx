'use client'

import * as React from 'react'

import { VisuallyHidden } from '../../ui/visually-hidden'
import { ConsentBanner } from './consent-banner'
import { ConsentContext, type ConsentContextValue } from './consent-context'
import { ConsentPreferences } from './consent-preferences'
import { type ConsentCategoryCopyMap, type ConsentCopy, DEFAULT_CONSENT_COPY } from './copy'
import {
  CONSENT_OPEN_EVENT,
  type ConsentEngine,
  type ConsentEngineOptions,
  createConsentEngine,
} from './engine'

export interface ConsentProviderProps {
  /**
   * Engine options — loaders, version, shared domain. Read ONCE, on the first
   * render; later changes are ignored (a new engine would re-run loaders).
   */
  options?: ConsentEngineOptions
  /** An engine you created yourself. Takes precedence over `options`. */
  engine?: ConsentEngine
  /** Render the built-in banner and preferences dialog. Default `true`. Set `false` to build your own UI on `useConsent()`. */
  ui?: boolean
  /** Override any UI string. Defaults are devalok.in's wording, verbatim. */
  copy?: Partial<ConsentCopy>
  /** What each category's vendors do on THIS site. Site-specific, so no default. */
  categoryCopy?: ConsentCategoryCopyMap
  /** The privacy policy section the banner and dialog link to. */
  policyHref?: string
  children?: React.ReactNode
}

/**
 * Cookie consent for a whole site. Put it once, high in the root layout.
 *
 * SSR-safe: the server render and the first client render are `pending` and
 * show nothing; the engine starts in an effect, reads the cookie, sets Google
 * Consent Mode defaults to denied, and only then runs the loaders a stored
 * choice allows. With no valid choice the banner appears.
 *
 * Any element with `data-consent-open` (a footer "Cookie settings" link) opens
 * the preferences dialog, as does `openConsentPreferences()` from anywhere.
 */
export function ConsentProvider({
  options,
  engine: engineProp,
  ui = true,
  copy: copyProp,
  categoryCopy = {},
  policyHref,
  children,
}: ConsentProviderProps) {
  const [engine] = React.useState(() => engineProp ?? createConsentEngine(options))
  const state = React.useSyncExternalStore(engine.subscribe, engine.getState, engine.getServerState)
  const [message, setMessage] = React.useState('')

  React.useEffect(() => {
    engine.start()

    const open = () => engine.openPreferences()
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (!target?.closest?.('[data-consent-open]')) return
      e.preventDefault()
      open()
    }
    window.addEventListener(CONSENT_OPEN_EVENT, open)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener(CONSENT_OPEN_EVENT, open)
      document.removeEventListener('click', onClick)
    }
  }, [engine])

  // Clear, then set on the next frame, so a repeated message is announced again.
  const announce = React.useCallback((msg: string) => {
    setMessage('')
    window.setTimeout(() => setMessage(msg), 120)
  }, [])

  const copy = React.useMemo<ConsentCopy>(() => ({ ...DEFAULT_CONSENT_COPY, ...copyProp }), [copyProp])

  const value = React.useMemo<ConsentContextValue>(
    () => ({
      engine,
      status: state.status,
      choice: state.choice,
      record: state.record,
      preferencesOpen: state.preferencesOpen,
      save: engine.save,
      acceptAll: engine.acceptAll,
      rejectAll: engine.rejectAll,
      openPreferences: engine.openPreferences,
      closePreferences: engine.closePreferences,
      copy,
      categoryCopy,
      policyHref,
      announce,
    }),
    [engine, state, copy, categoryCopy, policyHref, announce],
  )

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {ui && (
        <>
          <ConsentBanner />
          <ConsentPreferences />
          <VisuallyHidden role="status" aria-live="polite">
            {message}
          </VisuallyHidden>
        </>
      )}
    </ConsentContext.Provider>
  )
}
ConsentProvider.displayName = 'ConsentProvider'
