import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionConfigContext } from 'framer-motion'
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from './sheet'

describe('Sheet accessibility', () => {
  it('should have no violations in open state with title and description', async () => {
    const { container } = render(
      <Sheet open>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your preferences.</SheetDescription>
        </SheetContent>
      </Sheet>,
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('closes on Escape key', async () => {
    const user = userEvent.setup()
    render(
      <Sheet>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your preferences.</SheetDescription>
        </SheetContent>
      </Sheet>,
    )
    await user.click(screen.getByRole('button', { name: 'Open Sheet' }))
    expect(screen.getByText('Settings')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByText('Settings')).not.toBeInTheDocument()
    })
  })

  it('forwards onEscapeKeyDown to Radix: preventDefault keeps the sheet open', async () => {
    const user = userEvent.setup()
    const onEscapeKeyDown = vi.fn((e: KeyboardEvent) => e.preventDefault())
    render(
      <Sheet>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent onEscapeKeyDown={onEscapeKeyDown}>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your preferences.</SheetDescription>
        </SheetContent>
      </Sheet>,
    )
    await user.click(screen.getByRole('button', { name: 'Open Sheet' }))
    await user.keyboard('{Escape}')
    expect(onEscapeKeyDown).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument()
  })

  it('forwards onOpenAutoFocus to Radix', async () => {
    const user = userEvent.setup()
    const onOpenAutoFocus = vi.fn()
    render(
      <Sheet>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent onOpenAutoFocus={onOpenAutoFocus}>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your preferences.</SheetDescription>
        </SheetContent>
      </Sheet>,
    )
    await user.click(screen.getByRole('button', { name: 'Open Sheet' }))
    await waitFor(() => expect(onOpenAutoFocus).toHaveBeenCalledTimes(1))
  })

  it('still passes DOM props (data-*, aria-*) to the content element', () => {
    render(
      <Sheet open>
        <SheetContent data-testid="sheet-content" aria-label="Filters">
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your preferences.</SheetDescription>
        </SheetContent>
      </Sheet>,
    )
    const content = screen.getByTestId('sheet-content')
    expect(content).toHaveAttribute('role', 'dialog')
    expect(content).toHaveAttribute('aria-label', 'Filters')
  })
})

// Reports the `reducedMotion` mode a `motion.*` element at this position would
// resolve. Framer reads it straight off MotionConfigContext, so asserting on the
// context is asserting on the real behaviour without driving animation frames
// in jsdom (same approach as motion-preference.test.tsx).
function ConfigProbe() {
  const cfg = React.useContext(MotionConfigContext)
  return <span data-testid="motion-cfg">{String(cfg.reducedMotion)}</span>
}

describe('Sheet reduced motion', () => {
  it('follows the OS reduced-motion setting by default, like Dialog (no slide-in)', async () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Configure your preferences.</SheetDescription>
          <ConfigProbe />
        </SheetContent>
      </Sheet>,
    )
    // "never" (framer's default) animates the x/y slide straight through
    // prefers-reduced-motion; "user" makes transforms jump to their end value.
    expect(screen.getByTestId('motion-cfg')).toHaveTextContent('user')
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
