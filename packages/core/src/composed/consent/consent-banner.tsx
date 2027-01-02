'use client'

import * as React from 'react'

import { Banner } from '../../ui/banner'
import { Button } from '../../ui/button'
import { useLink } from '../../ui/lib/link-context'
import { cn } from '../../ui/lib/utils'
import { Link } from '../../ui/link'
import { useConsent } from './consent-context'

export interface ConsentBannerProps {
  className?: string
}

/**
 * The first-visit cookie banner. Renders only while no valid choice is stored
 * (`status === "undecided"`), so nothing appears in the server HTML.
 *
 * A card fixed to the bottom of the viewport — across the bottom on a phone,
 * in the bottom-left corner from `sm` up. It is not modal and never takes
 * focus. An in-flow spacer of the card's height sits where the banner is
 * rendered (the end of the provider's children), so the end of the page can
 * always scroll clear of the card on a small screen.
 *
 * Reject and Accept are the same component at the same size, Reject first:
 * refusing has to be as easy as agreeing (EDPB 03/2022, 05/2020; CNIL; ICO).
 */
export const ConsentBanner = React.forwardRef<HTMLDivElement, ConsentBannerProps>(
  ({ className }, ref) => {
    const { engine, status, copy, policyHref, save, openPreferences, announce } = useConsent()
    const PolicyLink = useLink()
    const textId = React.useId()
    const cardRef = React.useRef<HTMLDivElement | null>(null)
    const [spacer, setSpacer] = React.useState(0)
    const visible = status === 'undecided'

    React.useEffect(() => {
      const el = cardRef.current
      if (!visible || !el) return
      announce(`${copy.bannerLabel}. ${copy.bannerText}`)
      const measure = () => {
        const rect = el.getBoundingClientRect()
        const bottomGap = window.innerHeight - rect.bottom
        setSpacer(Math.ceil(rect.height + Math.max(0, bottomGap)))
      }
      measure()
      if (typeof ResizeObserver === 'undefined') return
      const ro = new ResizeObserver(measure)
      ro.observe(el)
      return () => ro.disconnect()
    }, [visible, announce, copy.bannerLabel, copy.bannerText])

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        cardRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )

    if (!visible) return null

    const decide = (all: boolean) => () => {
      if (save({ analytics: all, marketing: all }).reloading) return
      // The engine drops categories the site does not offer; announce what was stored.
      announce(copy.savedAnnouncement(engine.getState().choice, engine.categories))
    }

    return (
      <>
        <div aria-hidden="true" data-consent-spacer="" style={{ height: spacer }} />
        <div
          ref={setRefs}
          className={cn(
            'fixed inset-x-ds-04 bottom-ds-04 z-sticky max-h-[60dvh] overflow-y-auto',
            'sm:inset-x-auto sm:left-ds-06 sm:bottom-ds-06 sm:w-full sm:max-w-sm',
            className,
          )}
        >
          <Banner
            color="neutral"
            role="region"
            aria-label={copy.bannerLabel}
            aria-describedby={textId}
            className="items-start rounded-surface border px-ds-05 py-ds-05 shadow-floating"
          >
            <div className="flex flex-col gap-ds-05">
              <p id={textId} className="m-0 text-body-md font-normal">
                {copy.bannerText}
                {policyHref && (
                  <>
                    {' '}
                    <Link asChild>
                      <PolicyLink href={policyHref}>{copy.policyLinkText}</PolicyLink>
                    </Link>
                  </>
                )}
              </p>
              <div className="grid grid-cols-2 gap-ds-03">
                <Button variant="soft" fullWidth onClick={decide(false)}>
                  {copy.rejectAll}
                </Button>
                <Button variant="soft" fullWidth onClick={decide(true)}>
                  {copy.acceptAll}
                </Button>
                {/* The span is on a wrapper: Button puts its className inside its own wrapper. */}
                <div className="col-span-2 flex justify-center">
                  <Button variant="link" aria-haspopup="dialog" onClick={openPreferences}>
                    {copy.managePreferences}
                  </Button>
                </div>
              </div>
            </div>
          </Banner>
        </div>
      </>
    )
  },
)
ConsentBanner.displayName = 'ConsentBanner'
