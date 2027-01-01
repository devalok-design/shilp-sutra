import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { BottomSheet } from '../bottom-sheet'

describe('BottomSheet', () => {
  it('renders when open', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test">
        Content
      </BottomSheet>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(
      <BottomSheet open={false} onOpenChange={() => {}} title="Test">
        Content
      </BottomSheet>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows drag handle by default', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test">
        Content
      </BottomSheet>,
    )
    // Drag handle is a small bar (h-1 w-8) rendered inside the portaled dialog
    const handle = document.body.querySelector('.h-1.w-8')
    expect(handle).toBeInTheDocument()
  })

  it('hides drag handle when dragHandle={false}', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test" dragHandle={false}>
        Content
      </BottomSheet>,
    )
    const handle = document.body.querySelector('.h-1.w-8')
    expect(handle).not.toBeInTheDocument()
  })

  it('has accessible dialog role with aria-label', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test sheet">
        Content
      </BottomSheet>,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-label', 'Test sheet')
  })

  it('gives the dialog a title that exists, and logs nothing', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test sheet">
        Content
      </BottomSheet>,
    )
    const labelledBy = screen.getByRole('dialog').getAttribute('aria-labelledby')!
    expect(document.getElementById(labelledBy)).toHaveTextContent('Test sheet')
    expect(document.getElementById(labelledBy)).toHaveClass('sr-only')
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    error.mockRestore()
    warn.mockRestore()
  })

  it('shows the title when asked', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test sheet" showTitle>
        Content
      </BottomSheet>,
    )
    expect(screen.getByRole('heading', { name: 'Test sheet' })).not.toHaveClass('sr-only')
  })

  // The swipe itself is not testable in jsdom. `pan-x` on the sheet, which framer
  // sets for a drag that starts anywhere, is what stopped a finger from scrolling it.
  it('leaves the finger to the content, and drags from the handle only', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test">
        Content
      </BottomSheet>,
    )
    expect(screen.getByRole('dialog').style.touchAction).toBe('')
    expect(document.body.querySelector('.h-1.w-8')!.parentElement).toHaveClass('touch-none')
  })

  it('has no handle to grab when it is not swipeable', () => {
    render(
      <BottomSheet open onOpenChange={() => {}} title="Test" swipeable={false}>
        Content
      </BottomSheet>,
    )
    expect(document.body.querySelector('.h-1.w-8')!.parentElement).not.toHaveClass('touch-none')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <BottomSheet open onOpenChange={() => {}} title="Test">
        Content
      </BottomSheet>,
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
