import { render, screen } from '@testing-library/react'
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

  it('shows the placeholder text when value is empty', () => {
    render(<InlineEdit value="" onSave={vi.fn()} placeholder="Add a title..." />)
    expect(screen.getByRole('textbox')).toHaveTextContent('Add a title...')
  })

  it('empty value: placeholder clears on focus, typed text saves, placeholder returns after Escape', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const { rerender } = render(<InlineEdit value="" onSave={onSave} placeholder="Add a title..." />)
    const textbox = screen.getByRole('textbox')

    // Focus and leave without typing: no save, placeholder comes back
    await user.click(textbox)
    expect(textbox.textContent).toBe('')
    await user.tab()
    expect(onSave).not.toHaveBeenCalled()
    expect(textbox).toHaveTextContent('Add a title...')

    // Escape reverts to the placeholder
    await user.click(textbox)
    await user.keyboard('Draft')
    await user.keyboard('{Escape}')
    expect(onSave).not.toHaveBeenCalled()
    expect(textbox).toHaveTextContent('Add a title...')

    // Typing saves only the typed text, never the placeholder
    await user.click(textbox)
    // let the select-all-on-focus frame run before typing
    await new Promise((r) => requestAnimationFrame(r))
    await user.keyboard('New title')
    await user.tab()
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith('New title')
    rerender(<InlineEdit value="New title" onSave={onSave} placeholder="Add a title..." />)
    expect(textbox).toHaveTextContent('New title')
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
