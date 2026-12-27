import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

// frimousse fetches emoji data from a CDN at runtime — mock it so tests stay
// offline and deterministic. Root exposes onEmojiSelect via a test button.
vi.mock('frimousse', () => {
  type AnyProps = { children?: React.ReactNode; onEmojiSelect?: (e: { emoji: string; label: string }) => void }
  const Root = ({ children, onEmojiSelect }: AnyProps) => (
    <div data-testid="emoji-picker-mock">
      <button onClick={() => onEmojiSelect?.({ emoji: '\u{1F604}', label: 'grinning face' })}>
        Pick emoji
      </button>
      {children}
    </div>
  )
  const Passthrough = ({ children }: AnyProps) => <div>{children}</div>
  const Search = (props: Record<string, unknown>) => <input {...props} />
  const ActiveEmoji = ({ children }: { children: (p: { emoji?: { emoji: string; label: string } }) => React.ReactNode }) => <div>{children({ emoji: undefined })}</div>
  const SkinToneSelector = (props: Record<string, unknown>) => <button type="button" {...props} />
  return {
    EmojiPicker: { Root, Search, Viewport: Passthrough, List: Passthrough, Loading: Passthrough, Empty: Passthrough, ActiveEmoji, SkinToneSelector },
  }
})

import { EmojiPicker, EmojiPickerPopover } from './emoji-picker'

describe('EmojiPicker', () => {
  it('renders without crashing', () => {
    render(<EmojiPicker onSelect={vi.fn()} />)
    expect(screen.getByTestId('emoji-picker-mock')).toBeInTheDocument()
  })

  it('maps a frimousse selection to EmojiData (native char + kebab id)', () => {
    const onSelect = vi.fn()
    render(<EmojiPicker onSelect={onSelect} />)
    fireEvent.click(screen.getByText('Pick emoji'))
    expect(onSelect).toHaveBeenCalledWith({ id: 'grinning-face', native: '\u{1F604}' })
  })

  // frimousse listens on `document`, so a key that gets there picks an emoji.
  it.each([
    ['isComposing', { isComposing: true }],
    ['keyCode 229', { keyCode: 229 }],
  ])('keeps the keys of a typing helper in the search field (%s)', (_name, helper) => {
    const onKey = vi.fn()
    document.addEventListener('keydown', onKey)
    try {
      render(<EmojiPicker onSelect={vi.fn()} />)
      const search = screen.getByPlaceholderText('Search emoji…')
      fireEvent.keyDown(search, { key: 'Enter', ...helper })
      fireEvent.keyDown(search, { key: 'Escape', ...helper })
      expect(onKey).not.toHaveBeenCalled()
      fireEvent.keyDown(search, { key: 'Enter' })
      expect(onKey).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', onKey)
    }
  })
})

describe('EmojiPickerPopover', () => {
  it('renders the trigger', () => {
    render(
      <EmojiPickerPopover onSelect={vi.fn()}>
        <button>Add emoji</button>
      </EmojiPickerPopover>,
    )
    expect(screen.getByRole('button', { name: 'Add emoji' })).toBeInTheDocument()
  })
})
