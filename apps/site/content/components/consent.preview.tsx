'use client'

import { Button } from '@devalok/shilp-sutra/ui/button'
import { useConsent, useConsentPreferences } from '@devalok/shilp-sutra/composed/consent'

/** This site is wrapped in ConsentProvider, so the example uses its real settings. */
export function ConsentHero() {
  const { status, choice } = useConsent()
  const { open } = useConsentPreferences()

  let current = 'You have not chosen yet.'
  if (status === 'decided') {
    current = choice.analytics ? 'Analytics is on.' : 'Only essential cookies are on.'
  }

  return (
    <div className="flex flex-col items-center gap-ds-04 text-center">
      <p className="max-w-md text-body-md text-surface-fg-muted">
        This site uses Consent. The button opens its real cookie settings, and what you save there
        applies to the whole site.
      </p>
      <Button variant="soft" onClick={open}>
        Cookie settings
      </Button>
      <p className="text-body-sm text-surface-fg">{current}</p>
    </div>
  )
}
