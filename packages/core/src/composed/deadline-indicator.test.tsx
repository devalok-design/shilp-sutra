import { act, render, screen } from '@testing-library/react'
import * as React from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach,describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { DeadlineIndicator } from './deadline-indicator'

describeConformance(
  'DeadlineIndicator',
  (props) => (
    <DeadlineIndicator deadline={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)} {...props} />
  ),
)

describe('DeadlineIndicator', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders green (success) for a far-off deadline', () => {
    // Freeze time to a known value
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    // 7 days in the future
    const deadline = new Date('2026-03-24T12:00:00Z')
    const { container } = render(<DeadlineIndicator deadline={deadline} />)
    expect(container.firstElementChild).toHaveClass('text-success-11')
    expect(screen.getByText('7d left')).toBeInTheDocument()
  })

  it('renders warning for deadline within warning threshold', () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    // 12 hours in the future (720 min, within default 1440 min warning)
    const deadline = new Date('2026-03-18T00:00:00Z')
    const { container } = render(<DeadlineIndicator deadline={deadline} />)
    expect(container.firstElementChild).toHaveClass('text-warning-11')
    expect(screen.getByText('12h left')).toBeInTheDocument()
  })

  it('renders critical for deadline within critical threshold', () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    // 2 hours in the future (120 min, within default 240 min critical)
    const deadline = new Date('2026-03-17T14:00:00Z')
    const { container } = render(<DeadlineIndicator deadline={deadline} />)
    expect(container.firstElementChild).toHaveClass('text-error-11')
    expect(screen.getByText('2h left')).toBeInTheDocument()
  })

  it('renders "Overdue" with bold error for past deadline', () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    // 2 days in the past
    const deadline = new Date('2026-03-15T12:00:00Z')
    const { container } = render(<DeadlineIndicator deadline={deadline} />)
    expect(container.firstElementChild).toHaveClass('text-error-11')
    expect(container.firstElementChild).toHaveClass('font-semibold')
    expect(screen.getByText('Overdue by 2d')).toBeInTheDocument()
  })

  it('renders "Overdue" for a deadline just past', () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    // 30 seconds ago — less than 1 minute
    const deadline = new Date(now - 30_000)
    render(<DeadlineIndicator deadline={deadline} />)
    expect(screen.getByText('Overdue')).toBeInTheDocument()
  })

  it('renders with showIcon', () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    const deadline = new Date('2026-03-24T12:00:00Z')
    const { container } = render(<DeadlineIndicator deadline={deadline} showIcon />)
    // tabler IconClock renders an SVG
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('accepts deadline as a string', () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    render(<DeadlineIndicator deadline="2026-03-24T12:00:00Z" />)
    expect(screen.getByText('7d left')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const now = new Date('2026-03-17T12:00:00Z').getTime()
    vi.spyOn(Date, 'now').mockReturnValue(now)

    const { container } = render(
      <DeadlineIndicator deadline={new Date('2026-03-24T12:00:00Z')} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  // The server and the browser read the clock at different moments, so a page
  // built earlier hydrated with other text: React error 418.
  describe('server-rendered', () => {
    const built = new Date('2026-03-17T12:00:00Z').getTime()

    async function hydrateAt(ui: React.ReactElement, now: number) {
      const clock = vi.spyOn(Date, 'now').mockReturnValue(built)
      const host = document.createElement('div')
      document.body.appendChild(host)
      host.innerHTML = renderToString(ui)
      const serverText = host.textContent
      clock.mockReturnValue(now)
      const errors: unknown[] = []
      const consoleError = vi.spyOn(console, 'error').mockImplementation((...a) => void errors.push(a[0]))
      let root!: ReturnType<typeof hydrateRoot>
      await act(async () => {
        root = hydrateRoot(host, ui, { onRecoverableError: (e) => void errors.push(e) })
      })
      consoleError.mockRestore()
      return {
        host,
        serverText,
        errors,
        cleanup: () => {
          act(() => root.unmount())
          host.remove()
        },
      }
    }

    it.each([
      ['a day later', '7d left', '6d left', 24 * 60],
      ['once the deadline is critical', '7d left', '3h left', 7 * 24 * 60 - 180],
      ['once it is overdue', '7d left', 'Overdue by 1d', 8 * 24 * 60],
    ])('hydrates without an error %s, then shows the current time', async (_, server, client, minutes) => {
      const r = await hydrateAt(
        <DeadlineIndicator deadline="2026-03-24T12:00:00Z" showIcon />,
        built + minutes * 60_000,
      )
      expect(r.serverText).toBe(server)
      expect(r.errors).toEqual([])
      expect(r.host.textContent).toBe(client)
      const root = r.host.firstElementChild!
      expect(root.className).toContain(client === '6d left' ? 'text-success-11' : 'text-error-11')
      expect(root.className).not.toMatch(client === '6d left' ? /text-error-11/ : /text-success-11/)
      r.cleanup()
    })

    it('hydrates format="absolute" without an error when the colour has changed', async () => {
      const r = await hydrateAt(
        <DeadlineIndicator deadline="2026-03-24T12:00:00Z" format="absolute" />,
        built + 8 * 24 * 60 * 60_000,
      )
      expect(r.errors).toEqual([])
      expect(r.host.firstElementChild!.className).toContain('text-error-11')
      r.cleanup()
    })
  })
})
