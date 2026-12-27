import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { InlineEdit } from './inline-edit'

describeConformance(
  'InlineEdit',
  (props) => <InlineEdit value="Hello" onSave={vi.fn()} aria-label="Title" {...props} />,
)

describe('InlineEdit', () => {
  it('renders the text value', () => {
    render(<InlineEdit value="Hello world" onSave={vi.fn()} />)
    expect(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('shows placeholder styling when value is empty', () => {
    render(<InlineEdit value="" onSave={vi.fn()} placeholder="Add a title..." />)
    const textbox = screen.getByRole('textbox')
    expect(textbox).toHaveClass('italic')
    expect(textbox).toHaveClass('text-surface-fg-subtle')
  })

  // CSS paints the hint from data-placeholder (checked in Chromium by the
  // WithPlaceholder story), so the editable text itself must stay empty.
  const HINT_CLASS = 'empty:before:content-[attr(data-placeholder)]'

  it('empty value: hint is painted by CSS and never part of the text', () => {
    render(<InlineEdit value="" onSave={vi.fn()} placeholder="Add a title..." />)
    const textbox = screen.getByRole('textbox')
    expect(textbox).toHaveAttribute('data-placeholder', 'Add a title...')
    expect(textbox).toHaveClass(HINT_CLASS)
    expect(textbox.textContent).toBe('')
  })

  it('empty value: hint goes on focus, returns after blur and Escape, typed text saves', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit value="" onSave={onSave} placeholder="Add a title..." />)
    const textbox = screen.getByRole('textbox')

    await user.click(textbox)
    expect(textbox).not.toHaveClass(HINT_CLASS)
    await user.tab()
    expect(onSave).not.toHaveBeenCalled()
    expect(textbox).toHaveClass(HINT_CLASS)

    await user.click(textbox)
    await user.keyboard('Draft')
    await user.keyboard('{Escape}')
    expect(onSave).not.toHaveBeenCalled()
    expect(textbox).toHaveClass(HINT_CLASS)
    expect(textbox.textContent).toBe('')

    await user.click(textbox)
    // let the select-all-on-focus frame run before typing
    await new Promise((r) => requestAnimationFrame(r))
    await user.keyboard('New title')
    await user.tab()
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith('New title')
  })

  it('empty value: Enter without typing, then leaving, saves nothing', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit value="" onSave={onSave} placeholder="Add a title..." />)
    await user.click(screen.getByRole('textbox'))
    await user.keyboard('{Enter}')
    await user.tab()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('empty value: leaving while an async save is pending does not save again', async () => {
    const user = userEvent.setup()
    let finish = () => {}
    const onSave = vi.fn(() => new Promise<void>((resolve) => { finish = resolve }))
    render(<InlineEdit value="" onSave={onSave} placeholder="Add a title..." />)
    await user.click(screen.getByRole('textbox'))
    await new Promise((r) => requestAnimationFrame(r))
    await user.keyboard('New title{Enter}')
    await user.tab()
    await act(async () => finish())
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith('New title')
  })

  it('empty value: the hint returns after a rejected save', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(() => Promise.reject(new Error('offline')))
    render(<InlineEdit value="" onSave={onSave} placeholder="Add a title..." />)
    const textbox = screen.getByRole('textbox')
    await user.click(textbox)
    await new Promise((r) => requestAnimationFrame(r))
    await user.keyboard('New title')
    await user.tab()
    await waitFor(() => expect(textbox).toHaveAttribute('contenteditable', 'true'))
    expect(textbox.textContent).toBe('')
    expect(textbox).toHaveClass(HINT_CLASS)
  })

  it('read-only empty field shows no "click to edit" hint', () => {
    const { container } = render(<InlineEdit value="" readOnly onSave={vi.fn()} />)
    const text = container.querySelector('[data-placeholder]')!
    expect(text.textContent).toBe('')
    expect(text).not.toHaveClass(HINT_CLASS)
  })

  it('renders as contentEditable textbox', () => {
    render(<InlineEdit value="Editable" onSave={vi.fn()} />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveAttribute('contenteditable', 'true')
  })

  it('is not editable when readOnly', () => {
    render(<InlineEdit value="Read only" onSave={vi.fn()} readOnly />)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText('Read only')).toBeInTheDocument()
  })

  it('is not editable when saving', () => {
    render(<InlineEdit value="Saving" onSave={vi.fn()} saving />)
    expect(screen.getByRole('textbox')).toHaveAttribute('contenteditable', 'false')
  })

  it('applies custom textClassName', () => {
    render(<InlineEdit value="Styled" onSave={vi.fn()} textClassName="text-ds-lg font-bold" />)
    const el = screen.getByRole('textbox')
    expect(el).toHaveClass('text-ds-lg')
    expect(el).toHaveClass('font-bold')
  })

  it('forwards className to wrapper', () => {
    render(<InlineEdit value="Wrapped" onSave={vi.fn()} className="my-wrapper" />)
    expect(screen.getByRole('textbox').parentElement).toHaveClass('my-wrapper')
  })

  it('click enters edit mode (shows focus ring)', async () => {
    const user = userEvent.setup()
    render(<InlineEdit value="Click me" onSave={vi.fn()} />)
    const textbox = screen.getByRole('textbox')

    await user.click(textbox)

    // Focused state applies ring-1 ring-accent-7 class
    expect(textbox).toHaveClass('ring-accent-7')
  })

  it('Enter saves and exits edit mode', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit value="Original" onSave={onSave} />)
    const textbox = screen.getByRole('textbox')

    await user.click(textbox)
    // Select all + type replaces content (clear + type drops first char in jsdom contentEditable)
    await user.tripleClick(textbox)
    await user.keyboard('Updated{Enter}')

    expect(onSave).toHaveBeenCalledWith('Updated')
  })

  it('Escape reverts and exits edit mode', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit value="Original" onSave={onSave} />)
    const textbox = screen.getByRole('textbox')

    await user.click(textbox)
    await user.keyboard('{Escape}')

    // Should NOT have called onSave
    expect(onSave).not.toHaveBeenCalled()
    // Text should revert to original
    expect(textbox).toHaveTextContent('Original')
  })

  it.each([
    ['empty', ''],
    ['filled', 'Old title'],
  ])('%s value: typing in the same frame as focus keeps every character', async (_, value) => {
    // Hold back animation frames: a fast typist, or a busy page, types before one runs.
    const frames: FrameRequestCallback[] = []
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => frames.push(cb))
    try {
      const user = userEvent.setup()
      const onSave = vi.fn()
      render(<InlineEdit value={value} onSave={onSave} aria-label="Title" />)
      await user.tab()
      await user.keyboard('C')
      act(() => frames.splice(0).forEach((cb) => cb(0)))
      await user.keyboard('all back{Enter}')
      expect(onSave).toHaveBeenCalledWith('Call back')
    } finally {
      raf.mockRestore()
    }
  })

  it('does not save when value is unchanged', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit value="Same" onSave={onSave} />)
    const textbox = screen.getByRole('textbox')

    await user.click(textbox)
    await user.keyboard('{Enter}')

    expect(onSave).not.toHaveBeenCalled()
  })

  it('readOnly prevents entering edit mode on click', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<InlineEdit value="No editing" onSave={onSave} readOnly />)
    const text = screen.getByText('No editing')

    await user.click(text)

    // Should not have focus ring (no role=textbox when readOnly)
    expect(text).not.toHaveClass('ring-accent-7')
  })

  it('forwards aria-label to the textbox element (not the wrapper)', () => {
    render(<InlineEdit value="Editable" onSave={vi.fn()} aria-label="Title" />)
    const textbox = screen.getByRole('textbox')
    expect(textbox).toHaveAttribute('aria-label', 'Title')
    // Wrapper div should NOT carry aria-label
    expect(textbox.parentElement).not.toHaveAttribute('aria-label')
  })

  it('forwards aria-labelledby to the textbox element', () => {
    render(
      <>
        <span id="ext-label">Project name</span>
        <InlineEdit value="Alpha" onSave={vi.fn()} aria-labelledby="ext-label" />
      </>,
    )
    const textbox = screen.getByRole('textbox')
    expect(textbox).toHaveAttribute('aria-labelledby', 'ext-label')
  })

  it('falls back to placeholder as aria-label when none is provided', () => {
    render(<InlineEdit value="" onSave={vi.fn()} placeholder="Add a title..." />)
    const textbox = screen.getByRole('textbox')
    expect(textbox).toHaveAttribute('aria-label', 'Add a title...')
  })

  it('has no accessibility violations (textbox has accessible name via fallback)', async () => {
    const { container } = render(
      <InlineEdit value="Editable text" onSave={vi.fn()} placeholder="Edit name" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
