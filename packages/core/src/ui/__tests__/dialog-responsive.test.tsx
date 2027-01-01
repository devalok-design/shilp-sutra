import { act, render, screen, waitFor } from '@testing-library/react'
import { MotionGlobalConfig } from 'framer-motion'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '../dialog'

describe('Dialog responsive', () => {
  it('applies mobile-first fullscreen + desktop override classes by default', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Test</DialogTitle>
          <p>Content</p>
        </DialogContent>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog.className).toContain('inset-0')
    expect(dialog.className).toContain('md:max-w-lg')
  })

  it('uses centered modal without fullscreen when responsive={false}', () => {
    render(
      <Dialog open>
        <DialogContent responsive={false}>
          <DialogTitle>Test</DialogTitle>
          <p>Content</p>
        </DialogContent>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog.className).toContain('max-w-lg')
    expect(dialog.className).not.toContain('inset-0')
  })

  it('has no accessibility violations in responsive mode', async () => {
    const { container } = render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Test</DialogTitle>
          <p>Content</p>
        </DialogContent>
      </Dialog>,
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

describe('turning a phone while it is open', () => {
  const width = window.innerWidth
  let turned: (() => void)[] = []

  beforeEach(() => {
    turned = []
    MotionGlobalConfig.skipAnimations = true
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (media) =>
        ({
          matches: false,
          media,
          addEventListener: (_: string, fn: () => void) => turned.push(fn),
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
        }) as unknown as MediaQueryList,
    )
  })
  afterEach(() => {
    MotionGlobalConfig.skipAnimations = false
    vi.restoreAllMocks()
    window.innerWidth = width
  })

  const turnTo = (px: number) =>
    act(() => {
      window.innerWidth = px
      turned.forEach((fn) => fn())
    })

  it('puts the panel back on the screen, and centres it again', async () => {
    window.innerWidth = 844
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Test</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    const dialog = await screen.findByRole('dialog')
    await waitFor(() => expect(dialog.style.transform).toContain('translateX(-50%)'))

    turnTo(390)
    await waitFor(() => expect(dialog.style.transform).not.toContain('-50%'))

    turnTo(844)
    await waitFor(() => expect(dialog.style.transform).toContain('translateX(-50%)'))
  })
})
