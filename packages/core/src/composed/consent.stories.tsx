import type { Meta, StoryObj } from '@storybook/react-vite'
import React from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Button } from '../ui/button'
import {
  type ConsentEnvironment,
  ConsentPreferences,
  ConsentProvider,
  DEVALOK_IN_CATEGORY_COPY,
  openConsentPreferences,
  POSTHOG_CATEGORY_COPY_PLACEHOLDER,
  useConsent,
} from './consent'

/**
 * Stories run no real vendors, so they declare the categories a site would get
 * from its loaders.
 */
const BOTH = ['analytics', 'marketing'] as const

/**
 * Stories keep the consent cookie in memory, so clicking around Storybook
 * never writes a real `dv_consent` cookie or reloads the frame.
 */
function memoryEnvironment(initialCookie = ''): () => ConsentEnvironment {
  let jar = initialCookie
  return () => ({
    window,
    document: {
      get cookie() {
        return jar
      },
      set cookie(raw: string) {
        const pair = raw.split(';')[0]
        const name = pair.split('=')[0]
        const rest = jar
          .split(/;\s*/)
          .filter((c) => c && !c.startsWith(name + '='))
        if (!/max-age=0/i.test(raw)) rest.push(pair)
        jar = rest.join('; ')
      },
      head: document.head,
      createElement: document.createElement.bind(document),
    } as unknown as Document,
    reload: () => console.info('[consent story] page would reload now'),
    now: () => Date.now(),
  })
}

function Page() {
  return (
    <div className="flex min-h-[120vh] flex-col gap-ds-05 p-ds-06">
      <h1 className="text-heading-lg">Page content</h1>
      <p className="text-body-md text-surface-fg-muted">Scroll to the end: the footer clears the banner on a phone.</p>
      <footer className="mt-auto border-t border-surface-border pt-ds-05 text-body-sm">
        <a href="#privacy" data-consent-open="">
          Cookie settings
        </a>
      </footer>
    </div>
  )
}

const meta: Meta<typeof ConsentProvider> = {
  title: 'Components/Feedback/Consent',
  component: ConsentProvider,
  tags: ['autodocs', 'beta'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '**Package:** `@devalok/shilp-sutra/composed/consent` · Cookie consent: a framework-free engine, GTM / gtag / PostHog loaders that never run before consent, and a banner + preferences dialog in devalok.in’s wording. Same `dv_consent` cookie format as devalok.in, host-only: one choice per site.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ConsentProvider>

/** First visit: no stored choice, so the banner shows. Nothing has loaded. */
export const FirstVisit: Story = {
  render: () => (
    <ConsentProvider
      options={{ categories: BOTH, environment: memoryEnvironment() }}
      categoryCopy={DEVALOK_IN_CATEGORY_COPY}
      policyHref="#privacy"
    >
      <Page />
    </ConsentProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole('region', { name: 'Cookie choices' })).toBeInTheDocument()
  },
}

/** The preferences dialog, opened from the banner's "Manage preferences". */
export const PreferencesOpen: Story = {
  render: FirstVisit.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: 'Manage preferences' }))
    const body = within(canvasElement.ownerDocument.body)
    await waitFor(() => expect(body.getByRole('dialog', { name: 'Cookie preferences' })).toBeInTheDocument())
  },
}

/** A returning visitor who allowed Analytics only: no banner. "Cookie settings" reopens the dialog with Analytics on. */
export const Decided: Story = {
  render: () => (
    <ConsentProvider
      options={{ categories: BOTH, environment: memoryEnvironment(`dv_consent=1.a1.m0.${Math.floor(Date.now() / 1000)}`) }}
      categoryCopy={DEVALOK_IN_CATEGORY_COPY}
      policyHref="#privacy"
    >
      <Page />
    </ConsentProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(canvas.queryByRole('region', { name: 'Cookie choices' })).toBeNull())
  },
}

/** A stored choice from an older consent version counts as none: the banner asks again. */
export const VersionBumped: Story = {
  render: () => (
    <ConsentProvider
      options={{ categories: BOTH, version: 2, environment: memoryEnvironment('dv_consent=1.a1.m1.1764000000') }}
      categoryCopy={DEVALOK_IN_CATEGORY_COPY}
      policyHref="#privacy"
    >
      <Page />
    </ConsentProvider>
  ),
}

/**
 * The Shilp Sutra site's rows: PostHog under Analytics, and no marketing
 * vendor, so the Marketing row is hidden and Accept all cannot grant it. The
 * PostHog line is a marked placeholder until the copywriter writes it.
 */
export const PostHogPlaceholderCopy: Story = {
  render: () => (
    <ConsentProvider
      options={{ categories: ['analytics'], environment: memoryEnvironment(`dv_consent=1.a0.m0.${Math.floor(Date.now() / 1000)}`) }}
      categoryCopy={{
        essential: { summary: DEVALOK_IN_CATEGORY_COPY.essential?.summary },
        analytics: POSTHOG_CATEGORY_COPY_PLACEHOLDER,
      }}
      policyHref="#privacy"
    >
      <div className="p-ds-06">
        <Button variant="soft" onClick={() => openConsentPreferences()}>
          Open preferences
        </Button>
      </div>
    </ConsentProvider>
  ),
}

function CustomUi() {
  const { status, choice, acceptAll, rejectAll, openPreferences } = useConsent()
  return (
    <div className="flex flex-col gap-ds-03 p-ds-06 text-body-md">
      <p>
        status: <code>{status}</code> · analytics: <code>{String(choice.analytics)}</code> · marketing:{' '}
        <code>{String(choice.marketing)}</code>
      </p>
      <div className="flex gap-ds-03">
        <Button variant="soft" onClick={rejectAll}>
          Reject all
        </Button>
        <Button variant="soft" onClick={acceptAll}>
          Accept all
        </Button>
        <Button variant="link" onClick={openPreferences}>
          Manage preferences
        </Button>
      </div>
    </div>
  )
}

/** `ui={false}` and `useConsent()`: the engine without the built-in banner. The dialog is still available via `<ConsentPreferences />`. */
export const HeadlessWithUseConsent: Story = {
  render: () => (
    <ConsentProvider ui={false} options={{ categories: BOTH, environment: memoryEnvironment() }}>
      <CustomUi />
      <ConsentPreferences />
    </ConsentProvider>
  ),
}

/** On a phone "Manage preferences" is readable from the first letter to the last. */
export const FirstVisitOnPhone: Story = {
  name: 'Test: "Manage preferences" is not cut on a phone',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  render: FirstVisit.render,
  play: async ({ canvasElement }) => {
    const button = await within(canvasElement).findByRole('button', { name: 'Manage preferences' })
    await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
  },
}

/** On a phone the dialog is as tall as the screen. Its buttons keep their own height. */
export const PreferencesOnPhone: Story = {
  name: 'Test: the preferences buttons keep their height on a phone',
  parameters: FirstVisitOnPhone.parameters,
  render: FirstVisit.render,
  play: async (context) => {
    await PreferencesOpen.play!(context)
    const dialog = within(within(context.canvasElement.ownerDocument.body).getByRole('dialog', { name: 'Cookie preferences' }))
    for (const name of ['Reject all', 'Accept all', 'Save choices']) {
      await waitFor(() => expect(dialog.getByRole('button', { name }).offsetHeight).toBe(40))
    }
  },
}
