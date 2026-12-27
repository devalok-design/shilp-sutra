import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { LinkProvider } from '../../../ui/lib/link-context'
import {
  ConsentProvider,
  type ConsentProviderProps,
  DEVALOK_IN_CATEGORY_COPY,
  openConsentPreferences,
  useConsent,
} from '../index'

function clearCookies() {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim()
    if (name) document.cookie = `${name}=; Max-Age=0; Path=/`
  }
}

afterEach(() => {
  clearCookies()
  window.dataLayer = undefined
})

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

function setup(props: Partial<ConsentProviderProps> = {}, children: React.ReactNode = <main>Page</main>) {
  const reload = vi.fn()
  const load = vi.fn()
  const user = userEvent.setup()
  const utils = render(
    <ConsentProvider
      policyHref="/privacy"
      categoryCopy={DEVALOK_IN_CATEGORY_COPY}
      {...props}
      options={{
        loaders: [{ id: 'spy', categories: ['analytics'], load }],
        categories: ['analytics', 'marketing'],
        environment: () => ({ window, document, reload, now: () => 1_764_000_000_000 }),
        ...props.options,
      }}
    >
      {children}
    </ConsentProvider>,
  )
  return { ...utils, user, reload, load }
}

const banner = () => screen.getByRole('region', { name: 'Cookie choices' })

describe('ConsentProvider — server render', () => {
  it('renders children and no banner or dialog on the server', () => {
    const html = renderToString(
      <ConsentProvider policyHref="/privacy">
        <main>Page</main>
      </ConsentProvider>,
    )
    expect(html).toContain('Page')
    expect(html).not.toContain('Cookie choices')
    expect(html).not.toContain('Reject all')
  })
})

describe('ConsentBanner', () => {
  it('appears on a first visit with devalok.in’s wording and the policy link', async () => {
    setup()
    expect(await screen.findByRole('region', { name: 'Cookie choices' })).toBeInTheDocument()
    expect(banner()).toHaveTextContent('We use optional analytics and visitor insights only if you allow them.')
    expect(within(banner()).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
    const buttons = within(banner()).getAllByRole('button').map((b) => b.textContent)
    expect(buttons).toEqual(['Reject all', 'Accept all', 'Manage preferences'])
  })

  it('does not take focus when it appears', async () => {
    setup()
    await screen.findByRole('region', { name: 'Cookie choices' })
    expect(document.activeElement).toBe(document.body)
  })

  it('has no axe violations', async () => {
    const { container } = setup()
    await screen.findByRole('region', { name: 'Cookie choices' })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('Reject all stores a refusal, loads nothing and hides the banner', async () => {
    const { user, load } = setup()
    await user.click(await screen.findByRole('button', { name: 'Reject all' }))
    expect(document.cookie).toMatch(/dv_consent=1\.a0\.m0\.1764000000/)
    expect(load).not.toHaveBeenCalled()
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull()
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Cookie choices saved. Analytics off. Marketing off.'),
    )
  })

  it('Accept all stores consent and runs the loader only then', async () => {
    const { user, load } = setup()
    await screen.findByRole('region', { name: 'Cookie choices' })
    expect(load).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Accept all' }))
    expect(load).toHaveBeenCalledTimes(1)
    expect(document.cookie).toMatch(/dv_consent=1\.a1\.m1\./)
  })

  it('stays away for a visitor who already chose', async () => {
    document.cookie = 'dv_consent=1.a0.m0.5; Path=/'
    const { load } = setup()
    await act(async () => {})
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull()
    expect(load).not.toHaveBeenCalled()
  })

  it('comes back when the version is raised', async () => {
    document.cookie = 'dv_consent=1.a1.m1.5; Path=/'
    const { load } = setup({ options: { version: 2 } })
    expect(await screen.findByRole('region', { name: 'Cookie choices' })).toBeInTheDocument()
    expect(load).not.toHaveBeenCalled()
  })

  it('leaves an in-flow spacer so the page end can scroll clear of it', async () => {
    const { container } = setup()
    await screen.findByRole('region', { name: 'Cookie choices' })
    const spacer = container.querySelector('[data-consent-spacer]')
    expect(spacer).not.toBeNull()
    expect(spacer).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('ConsentPreferences', () => {
  it('opens from Manage preferences with labelled switches, all optional ones off', async () => {
    const { user } = setup()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog', { name: 'Cookie preferences' })
    expect(within(dialog).getByRole('switch', { name: 'Essential' })).toBeDisabled()
    expect(within(dialog).getByRole('switch', { name: 'Essential' })).toBeChecked()
    expect(within(dialog).getByRole('switch', { name: 'Analytics' })).not.toBeChecked()
    expect(within(dialog).getByRole('switch', { name: 'Marketing' })).not.toBeChecked()
    expect(within(dialog).getByRole('switch', { name: 'Analytics' })).toHaveAccessibleDescription(
      'Google Analytics 4: which pages people read.',
    )
    expect(within(dialog).getByText('Always on')).toBeInTheDocument()
  })

  it('moves focus into the dialog', async () => {
    const { user } = setup()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog')
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
  })

  it('has no axe violations', async () => {
    const { user } = setup()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog')
    expect(await axe(dialog)).toHaveNoViolations()
  })

  it('Save choices stores the switches as set', async () => {
    const { user, load } = setup()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('switch', { name: 'Analytics' }))
    await user.click(within(dialog).getByRole('button', { name: 'Save choices' }))
    expect(document.cookie).toMatch(/dv_consent=1\.a1\.m0\./)
    expect(load).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull()
  })

  it('Escape closes without saving', async () => {
    const { user } = setup()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('switch', { name: 'Analytics' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.cookie).not.toMatch(/dv_consent/)
    expect(banner()).toBeInTheDocument()
  })

  it('reopens from a [data-consent-open] link, showing the stored choice', async () => {
    document.cookie = 'dv_consent=1.a0.m1.5; Path=/'
    const { user } = setup({}, <a href="/privacy" data-consent-open="">Cookie settings</a>)
    await user.click(screen.getByRole('link', { name: 'Cookie settings' }))
    const dialog = await screen.findByRole('dialog', { name: 'Cookie preferences' })
    expect(within(dialog).getByRole('switch', { name: 'Marketing' })).toBeChecked()
    expect(within(dialog).getByRole('switch', { name: 'Analytics' })).not.toBeChecked()
  })

  it('reopens from openConsentPreferences()', async () => {
    document.cookie = 'dv_consent=1.a0.m0.5; Path=/'
    setup()
    await act(async () => {})
    act(() => openConsentPreferences())
    expect(await screen.findByRole('dialog', { name: 'Cookie preferences' })).toBeInTheDocument()
  })

  it('withdrawing a loaded category reloads the page', async () => {
    document.cookie = 'dv_consent=1.a1.m0.5; Path=/'
    const { user, load, reload } = setup()
    await waitFor(() => expect(load).toHaveBeenCalledTimes(1))
    act(() => openConsentPreferences())
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Reject all' }))
    expect(reload).toHaveBeenCalledTimes(1)
  })
})

describe('a site with no marketing vendor', () => {
  function analyticsOnly() {
    const load = vi.fn()
    const user = userEvent.setup()
    render(
      <ConsentProvider
        policyHref="/privacy"
        options={{
          loaders: [{ id: 'posthog', categories: ['analytics'], load }],
          environment: () => ({ window, document, reload: vi.fn(), now: () => 1_764_000_000_000 }),
        }}
      >
        <main>Page</main>
      </ConsentProvider>,
    )
    return { user, load }
  }

  it('hides the Marketing row and its switch', async () => {
    const { user } = analyticsOnly()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog', { name: 'Cookie preferences' })
    expect(within(dialog).getByRole('switch', { name: 'Analytics' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('switch', { name: 'Marketing' })).toBeNull()
    expect(within(dialog).queryByText('Marketing')).toBeNull()
    expect(within(dialog).getAllByRole('switch')).toHaveLength(2)
    expect(await axe(dialog)).toHaveNoViolations()
  })

  it('Accept all does not grant Marketing, and the announcement does not mention it', async () => {
    const { user, load } = analyticsOnly()
    await user.click(await screen.findByRole('button', { name: 'Accept all' }))
    expect(document.cookie).toMatch(/dv_consent=1\.a1\.m0\./)
    expect(load).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Cookie choices saved. Analytics on.'))
    expect(screen.getByRole('status')).not.toHaveTextContent('Marketing')
  })

  it('Accept all in the dialog does not grant it either', async () => {
    const { user } = analyticsOnly()
    await user.click(await screen.findByRole('button', { name: 'Manage preferences' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Accept all' }))
    expect(document.cookie).toMatch(/dv_consent=1\.a1\.m0\./)
  })
})

describe('useConsent', () => {
  it('exposes state and actions for a custom UI', async () => {
    function Custom() {
      const { status, choice, acceptAll } = useConsent()
      return (
        <button type="button" onClick={acceptAll}>
          {status}:{String(choice.analytics)}
        </button>
      )
    }
    const user = userEvent.setup()
    render(
      <ConsentProvider ui={false} options={{ categories: ['analytics', 'marketing'], environment: () => ({ window, document, reload: vi.fn(), now: Date.now }) }}>
        <Custom />
      </ConsentProvider>,
    )
    expect(await screen.findByRole('button', { name: 'undecided:false' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Cookie choices' })).toBeNull()
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('button', { name: 'decided:true' })).toBeInTheDocument()
  })

  it('throws outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Orphan() {
      useConsent()
      return null
    }
    expect(() => render(<Orphan />)).toThrow(/ConsentProvider/)
    spy.mockRestore()
  })
})

describe('policy link', () => {
  const RouterLink = React.forwardRef<
    HTMLAnchorElement,
    React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
  >(({ children, ...props }, ref) => (
    <a ref={ref} data-router-link="" {...props}>
      {children}
    </a>
  ))
  RouterLink.displayName = 'RouterLink'

  it('uses the link component from LinkProvider in the banner and the dialog', async () => {
    const user = userEvent.setup()
    render(
      <LinkProvider component={RouterLink}>
        <ConsentProvider policyHref="/privacy">
          <main>Page</main>
        </ConsentProvider>
      </LinkProvider>,
    )
    await waitFor(() => expect(banner()).toBeInTheDocument())
    const inBanner = within(banner()).getByRole('link')
    expect(inBanner).toHaveAttribute('data-router-link')
    expect(inBanner).toHaveAttribute('href', '/privacy')

    await user.click(within(banner()).getByRole('button', { name: /manage/i }))
    const inDialog = within(await screen.findByRole('dialog')).getByRole('link')
    expect(inDialog).toHaveAttribute('data-router-link')
    expect(inDialog).toHaveAttribute('href', '/privacy')
  })

  // An in-app link does not reload the page, so nothing else would close the
  // dialog and it would sit on top of the policy page.
  it('closes the dialog on a plain click, and keeps it for a new-tab click', async () => {
    const user = userEvent.setup()
    const navigate = vi.fn()
    const AppLink = React.forwardRef<
      HTMLAnchorElement,
      React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
    >(({ children, onClick, ...props }, ref) => (
      <a
        ref={ref}
        {...props}
        onClick={(e) => {
          onClick?.(e)
          e.preventDefault()
          navigate(props.href)
        }}
      >
        {children}
      </a>
    ))
    AppLink.displayName = 'AppLink'
    render(
      <LinkProvider component={AppLink}>
        <ConsentProvider policyHref="/privacy">
          <main>Page</main>
        </ConsentProvider>
      </LinkProvider>,
    )
    await waitFor(() => expect(banner()).toBeInTheDocument())
    await user.click(within(banner()).getByRole('button', { name: /manage/i }))
    const link = within(await screen.findByRole('dialog')).getByRole('link')

    await user.keyboard('{Control>}')
    await user.click(link)
    await user.keyboard('{/Control}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(link)
    expect(navigate).toHaveBeenLastCalledWith('/privacy')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
