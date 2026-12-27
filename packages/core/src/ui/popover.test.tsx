import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { Popover, PopoverContent,PopoverTrigger } from './popover'

function renderPopover(props?: { className?: string }) {
  return render(
    <Popover>
      <PopoverTrigger asChild>
        <button>Open popover</button>
      </PopoverTrigger>
      <PopoverContent className={props?.className}>
        <p>Popover body</p>
      </PopoverContent>
    </Popover>,
  )
}

describe('Popover', () => {
  it('renders the trigger', () => {
    renderPopover()
    expect(screen.getByRole('button', { name: 'Open popover' })).toBeInTheDocument()
  })

  it('does not show content when closed', () => {
    renderPopover()
    expect(screen.queryByText('Popover body')).not.toBeInTheDocument()
  })

  it('opens on trigger click and shows content', async () => {
    const user = userEvent.setup()
    renderPopover()
    await user.click(screen.getByRole('button', { name: 'Open popover' }))
    expect(screen.getByText('Popover body')).toBeInTheDocument()
  })

  it('calls onOpenChange(false) on second trigger click', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Popover onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button>Toggle</button>
        </PopoverTrigger>
        <PopoverContent>Content</PopoverContent>
      </Popover>,
    )
    const trigger = screen.getByRole('button', { name: 'Toggle' })
    await user.click(trigger)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    await user.click(trigger)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('supports controlled open state', () => {
    render(
      <Popover open>
        <PopoverTrigger asChild>
          <button>Trigger</button>
        </PopoverTrigger>
        <PopoverContent>Controlled content</PopoverContent>
      </Popover>,
    )
    expect(screen.getByText('Controlled content')).toBeInTheDocument()
  })

  it('calls onOpenChange when toggled', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Popover onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button>Toggle</button>
        </PopoverTrigger>
        <PopoverContent>Content</PopoverContent>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Toggle' }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('merges className on content', async () => {
    const user = userEvent.setup()
    renderPopover({ className: 'custom-popover' })
    await user.click(screen.getByRole('button', { name: 'Open popover' }))
    expect(screen.getByText('Popover body').closest('[class*="custom-popover"]')).toBeInTheDocument()
  })

  it('has no axe violations when open', async () => {
    const user = userEvent.setup()
    const { container } = renderPopover()
    await user.click(screen.getByRole('button', { name: 'Open popover' }))
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

describe('Popover below 768px', () => {
  const originalWidth = window.innerWidth

  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 375 })
  })

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: originalWidth })
  })

  it('returns focus to the trigger when the bottom sheet closes', async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Trigger</PopoverTrigger>
        <PopoverContent>
          <button type="button">Inside</button>
        </PopoverContent>
      </Popover>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders content as a bottom sheet by default', () => {
    render(
      <Popover open>
        <PopoverTrigger asChild>
          <button>Trigger</button>
        </PopoverTrigger>
        <PopoverContent className="custom-popover">Mobile content</PopoverContent>
      </Popover>,
    )
    expect(screen.getByRole('dialog', { name: 'Options' })).toBeInTheDocument()
    expect(screen.getByText('Mobile content').closest('.w-72')).toBeNull()
  })

  it('stays an anchored popover when responsive={false}', async () => {
    const { container } = render(
      <Popover open>
        <PopoverTrigger asChild>
          <button>Trigger</button>
        </PopoverTrigger>
        <PopoverContent responsive={false} className="custom-popover">
          Desktop content
        </PopoverContent>
      </Popover>,
    )
    expect(screen.queryByRole('dialog', { name: 'Options' })).not.toBeInTheDocument()
    const content = screen.getByText('Desktop content').closest('.custom-popover')
    expect(content).toHaveClass('w-72')
    expect(content).not.toHaveAttribute('responsive')
    expect(await axe(container)).toHaveNoViolations()
  })
})
