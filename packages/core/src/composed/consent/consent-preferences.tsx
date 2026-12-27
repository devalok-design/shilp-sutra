'use client'

import * as React from 'react'

import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog'
import { Label } from '../../ui/label'
import { useLink } from '../../ui/lib/link-context'
import { Link } from '../../ui/link'
import { Switch } from '../../ui/switch'
import { useConsent } from './consent-context'
import type { ConsentCategory, ConsentChoice } from './engine'

export interface ConsentPreferencesProps {
  className?: string
}

type Row = 'essential' | ConsentCategory

/**
 * The cookie preferences dialog. Opens when `openPreferences()` is called —
 * from the banner's "Manage preferences", a `[data-consent-open]` link,
 * `openConsentPreferences()`, or `useConsentPreferences().open`.
 *
 * Built on Dialog: focus moves in and is trapped, Escape and the close button
 * dismiss without saving, and focus returns to where it was. Switches start
 * from the stored choice (all off for a first visit). "Save choices" saves the
 * switches as set; Reject all / Accept all are the banner's equal pair.
 */
export function ConsentPreferences({ className }: ConsentPreferencesProps) {
  const { engine, preferencesOpen, choice, copy, categoryCopy, policyHref, save, closePreferences, announce } =
    useConsent()
  const PolicyLink = useLink()
  // A category no vendor on this site uses gets no row and no switch.
  const rows: readonly Row[] = ['essential', ...engine.categories]
  const [draft, setDraft] = React.useState<ConsentChoice>(choice)
  const baseId = React.useId()

  // Each opening starts from what is stored, not from an abandoned draft.
  React.useEffect(() => {
    if (preferencesOpen) setDraft(choice)
  }, [preferencesOpen, choice])

  const decide = (next: ConsentChoice) => {
    if (!save(next).reloading) announce(copy.savedAnnouncement(engine.getState().choice, engine.categories))
  }

  // An in-app link does not reload the page, so the dialog would stay open over
  // the policy. A modified click opens a new tab and leaves this page as it is.
  const closeForNavigation = (e: React.MouseEvent) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) closePreferences()
  }

  return (
    <Dialog open={preferencesOpen} onOpenChange={(open) => !open && closePreferences()}>
      <DialogContent className={className} aria-describedby={`${baseId}-intro`}>
        <DialogHeader>
          <DialogTitle>{copy.preferencesTitle}</DialogTitle>
          <DialogDescription id={`${baseId}-intro`}>
            {copy.preferencesIntro}
            {policyHref && (
              <>
                {' '}
                <Link asChild>
                  <PolicyLink href={policyHref} onClick={closeForNavigation}>
                    {copy.policyLinkText}
                  </PolicyLink>
                </Link>
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <ul className="m-0 flex list-none flex-col p-0">
          {rows.map((row) => {
            const id = `${baseId}-${row}`
            const name = copy.categoryNames[row]
            const text = categoryCopy[row]
            const essential = row === 'essential'
            return (
              <li
                key={row}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-ds-05 gap-y-ds-02 border-t border-surface-border py-ds-04"
              >
                <div className="flex items-center gap-ds-03">
                  <Label htmlFor={id}>{name}</Label>
                  {essential && (
                    <Badge size="sm" variant="subtle" color="neutral">
                      {copy.alwaysOn}
                    </Badge>
                  )}
                </div>
                <Switch
                  id={id}
                  className="row-span-2 self-center"
                  aria-describedby={text?.summary ? `${id}-sum` : undefined}
                  checked={essential ? true : draft[row as ConsentCategory]}
                  disabled={essential}
                  onCheckedChange={
                    essential
                      ? undefined
                      : (on) => setDraft((d) => ({ ...d, [row]: on }))
                  }
                />
                {text?.summary && (
                  <p id={`${id}-sum`} className="col-start-1 m-0 text-body-sm text-surface-fg-muted">
                    {text.summary}
                  </p>
                )}
                {text?.details && (
                  <details className="col-span-2">
                    <summary
                      aria-label={copy.detailsAbout(name)}
                      className="inline-flex min-h-ds-xs cursor-pointer items-center text-body-sm font-semibold text-accent-11 rounded-control-inner focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9"
                    >
                      {copy.details}
                    </summary>
                    <p className="m-0 pt-ds-02 text-body-sm text-surface-fg-muted">{text.details}</p>
                  </details>
                )}
              </li>
            )
          })}
        </ul>

        <DialogFooter className="grid grid-cols-2 gap-ds-03 sm:grid-cols-3 sm:space-x-0">
          <Button variant="soft" fullWidth onClick={() => decide({ analytics: false, marketing: false })}>
            {copy.rejectAll}
          </Button>
          <Button variant="soft" fullWidth onClick={() => decide({ analytics: true, marketing: true })}>
            {copy.acceptAll}
          </Button>
          <Button className="col-span-2 sm:col-span-1" fullWidth onClick={() => decide(draft)}>
            {copy.saveChoices}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
ConsentPreferences.displayName = 'ConsentPreferences'
