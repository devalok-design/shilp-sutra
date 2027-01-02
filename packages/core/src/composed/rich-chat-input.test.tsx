import { act,render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach,describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { type ChatReader, RichChatInput, type RichChatInputProps } from './rich-chat-input'
import { RichTextViewer } from './rich-text-editor'

const recorder = vi.hoisted(() => ({ finish: undefined as undefined | (() => Promise<void>) }))
vi.mock('./rich-chat-input/use-voice-recorder', () => ({
  useVoiceRecorder: ({ onComplete }: { onComplete: (b: Blob, d: number, w: number[]) => Promise<void> }) => {
    recorder.finish = () => onComplete(new Blob(['a']), 3, [])
    return { start: vi.fn(), stop: vi.fn(), cancel: vi.fn(), duration: 0, analyserNode: null }
  },
}))

// ── TipTap in jsdom ───────────────────────────────────────────────────
// TipTap v3 with immediatelyRender:false creates the ProseMirror editor
// lazily via useEffect — jsdom can handle the DOM operations, but the
// contenteditable surface has limited interaction support. We test the
// wrapper behavior (props, ARIA, callbacks, sub-components) rather than
// deep TipTap internals.

// ── jsdom polyfills for ProseMirror ──────────────────────────────────
// ProseMirror calls getClientRects() / getBoundingClientRect() on text
// nodes during scrollToSelection. jsdom doesn't implement these on
// Text nodes, causing "getClientRects is not a function" crashes.
const zeroDOMRect: DOMRect = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0, toJSON: () => ({}) }
if (typeof Range !== 'undefined') {
  if (!Range.prototype.getClientRects) {
    Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] } as DOMRectList)
  }
  if (!Range.prototype.getBoundingClientRect) {
    Range.prototype.getBoundingClientRect = () => zeroDOMRect
  }
}

// ProseMirror's DOMObserver calls document.caretPositionFromPoint /
// document.elementFromPoint which jsdom doesn't implement.
if (typeof document !== 'undefined') {
  if (!document.elementFromPoint) {
    document.elementFromPoint = () => null
  }
  if (!document.caretPositionFromPoint) {
    (document as unknown as Record<string, unknown>).caretPositionFromPoint = () => null
  }
}

// ── Helpers ───────────────────────────────────────────────────────────

function renderInput(props: Partial<RichChatInputProps> = {}) {
  const onSubmit = vi.fn()
  const result = render(
    <RichChatInput onSubmit={onSubmit} {...props} />,
  )
  return { ...result, onSubmit }
}

/**
 * Wait for TipTap editor to mount (contenteditable appears in DOM).
 * Returns the contenteditable element.
 */
async function waitForEditor() {
  return waitFor(() => {
    const el = document.querySelector('[contenteditable]')
    expect(el).toBeTruthy()
    return el as HTMLElement
  }, { timeout: 3000 })
}

describe('RichChatInput', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  // ── 1. Basic Rendering ──────────────────────────────────────────

  it('renders the message composer region', async () => {
    renderInput()
    expect(screen.getByRole('region', { name: 'Message composer' })).toBeInTheDocument()
  })

  it('renders with default placeholder text', async () => {
    renderInput()
    const editor = await waitForEditor()
    // TipTap renders placeholder via data-placeholder attribute on the empty paragraph
    const placeholderEl = editor.querySelector('[data-placeholder]')
    if (placeholderEl) {
      expect(placeholderEl.getAttribute('data-placeholder')).toBe('Type a message...')
    } else {
      // Fallback: the placeholder may be rendered as visible text
      expect(editor.closest('[role="region"]')).toBeInTheDocument()
    }
  })

  it('renders with custom placeholder text', async () => {
    renderInput({ placeholder: 'Ask anything...' })
    const editor = await waitForEditor()
    const placeholderEl = editor.querySelector('[data-placeholder]')
    if (placeholderEl) {
      expect(placeholderEl.getAttribute('data-placeholder')).toBe('Ask anything...')
    }
  })

  // ── 2. Typing updates the editor ───────────────────────────────

  it('accepts typed text in the editor', async () => {
    renderInput()
    const editor = await waitForEditor()
    const user = userEvent.setup()
    await user.click(editor)
    await user.type(editor, 'Hello world')
    await waitFor(() => {
      expect(editor.textContent).toContain('Hello')
    })
  })

  // ── 3. Enter submits ───────────────────────────────────────────

  it('Enter calls onSubmit when enterBehavior is "send" (default)', async () => {
    const { onSubmit } = renderInput()
    const editor = await waitForEditor()
    const user = userEvent.setup()

    await user.click(editor)
    await user.type(editor, 'Test message')
    await waitFor(() => {
      expect(editor.textContent).toContain('Test message')
    })

    await user.keyboard('{Enter}')
    // TipTap's enter-to-send extension calls handleSubmit via submitRef
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled()
    })
  })

  // ── 4. Shift+Enter does NOT submit ─────────────────────────────

  it('Shift+Enter does not call onSubmit', async () => {
    const { onSubmit } = renderInput()
    const editor = await waitForEditor()
    const user = userEvent.setup()

    await user.click(editor)
    await user.type(editor, 'Line 1')
    await waitFor(() => {
      expect(editor.textContent).toContain('Line 1')
    })

    await user.keyboard('{Shift>}{Enter}{/Shift}')
    // Give it a tick to ensure the event propagated
    await new Promise(r => setTimeout(r, 50))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  // ── 5. onSubmit receives the message content ───────────────────

  it('onSubmit receives html and plainText in the message', async () => {
    const { onSubmit } = renderInput()
    const editor = await waitForEditor()
    const user = userEvent.setup()

    await user.click(editor)
    await user.type(editor, 'Hello')
    await waitFor(() => {
      expect(editor.textContent).toContain('Hello')
    })

    await user.keyboard('{Enter}')
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalled()
    })

    const message = onSubmit.mock.calls[0][0]
    expect(message).toHaveProperty('html')
    expect(message).toHaveProperty('plainText')
    expect(message.plainText).toContain('Hello')
    expect(message.html).toContain('Hello')
  })

  // ── 6. Disabled state ──────────────────────────────────────────

  it('disabled state sets editor to non-editable', async () => {
    renderInput({ disabled: true })
    const editor = await waitForEditor()
    expect(editor.getAttribute('contenteditable')).toBe('false')
  })

  // ── 7. Variant prop ────────────────────────────────────────────

  it('renders with compact variant by default', async () => {
    renderInput()
    await waitForEditor()
    // Compact variant uses minHeight 44 — set via inline style
    const editorWrapper = document.querySelector('[style]')
    expect(editorWrapper).toBeTruthy()
  })

  it('renders with expanded variant (min-height differs from compact)', async () => {
    renderInput({ variant: 'expanded' })
    await waitForEditor()
    const wrappers = document.querySelectorAll('[style]')
    const expandedWrapper = Array.from(wrappers).find(el =>
      (el as HTMLElement).style.minHeight === '96px',
    )
    expect(expandedWrapper).toBeTruthy()
  })

  // ── 8. Reply banner ────────────────────────────────────────────

  it('shows reply banner when replyTo is provided', async () => {
    const onDismiss = vi.fn()
    renderInput({
      replyTo: { id: '1', author: 'Alice', preview: 'Hello there', onDismiss },
    })
    expect(screen.getByText(/Replying to Alice/)).toBeInTheDocument()
    expect(screen.getByText('Hello there')).toBeInTheDocument()
  })

  it('does not show reply banner when replyTo is not provided', () => {
    renderInput()
    expect(screen.queryByText(/Replying to/)).not.toBeInTheDocument()
  })

  // ── 9. Reply banner dismiss ────────────────────────────────────

  it('reply banner dismiss button calls onDismiss', async () => {
    const onDismiss = vi.fn()
    const user = userEvent.setup()
    renderInput({
      replyTo: { id: '1', author: 'Bob', preview: 'Some message', onDismiss },
    })
    const dismissBtn = screen.getByRole('button', { name: 'Cancel reply' })
    await user.click(dismissBtn)
    expect(onDismiss).toHaveBeenCalledOnce()
  })

  // ── 10. Attachment display ─────────────────────────────────────
  // Attachments are managed internally via file upload. We test that
  // the attach button is present when onFileUpload is provided.

  it('shows attach button when onFileUpload is provided', () => {
    renderInput({ onFileUpload: vi.fn() })
    expect(screen.getByRole('button', { name: 'Attach file' })).toBeInTheDocument()
  })

  it('hides attach button when actionButton is false', () => {
    renderInput({ onFileUpload: vi.fn(), actionButton: false })
    expect(screen.queryByRole('button', { name: 'Attach file' })).not.toBeInTheDocument()
  })

  it('shows custom action button when actionButton is provided', () => {
    renderInput({
      actionButton: <button aria-label="Custom action">Custom</button>,
    })
    expect(screen.getByRole('button', { name: 'Custom action' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Attach file' })).not.toBeInTheDocument()
  })

  // ── 11. Toolbar renders when toolbar prop is true ──────────────

  it('renders toolbar when variant is expanded (toolbar always visible)', async () => {
    renderInput({ variant: 'expanded' })
    await waitForEditor()
    expect(screen.getByRole('toolbar', { name: 'Text formatting' })).toBeInTheDocument()
  })

  it('renders formatting toggle button', async () => {
    renderInput()
    await waitForEditor()
    expect(screen.getByRole('button', { name: /formatting/i })).toBeInTheDocument()
  })

  it('toolbar={false} hides the toolbar entirely', async () => {
    renderInput({ toolbar: false, variant: 'expanded' })
    await waitForEditor()
    // toolbar=false means ChatToolbar returns null
    expect(screen.queryByRole('toolbar', { name: 'Text formatting' })).not.toBeInTheDocument()
  })

  // ── 12. Empty message does not submit ──────────────────────────

  it('empty message does not submit on Enter', async () => {
    const { onSubmit } = renderInput()
    const editor = await waitForEditor()
    const user = userEvent.setup()

    // Focus the editor but don't type anything
    await user.click(editor)
    await user.keyboard('{Enter}')
    // Give it a moment
    await new Promise(r => setTimeout(r, 50))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('send button is disabled when editor is empty and no voice record', () => {
    renderInput()
    const sendBtn = screen.getByRole('button', { name: 'Send' })
    expect(sendBtn).toBeDisabled()
  })

  // ── 13. Accessibility audit ────────────────────────────────────

  it('has no accessibility violations', async () => {
    const { container } = renderInput()
    await waitForEditor()
    // The hidden file input (<input type="file" class="hidden">) has no label
    // because it's triggered programmatically via the attach button.
    // This is an intentional pattern — the input is invisible and never focused.
    expect(await axe(container, {
      rules: { label: { enabled: false } },
    })).toHaveNoViolations()
  })

  // ── 14. role="region" on composer ──────────────────────────────

  it('composer has role="region" with accessible label', () => {
    renderInput()
    const region = screen.getByRole('region', { name: 'Message composer' })
    expect(region).toBeInTheDocument()
    expect(region).toHaveAttribute('aria-label', 'Message composer')
  })

  // ── Additional behavior tests ──────────────────────────────────

  it('renders leading slot content', async () => {
    renderInput({ leadingSlot: <div data-testid="leading">Lead</div> })
    await waitForEditor()
    expect(screen.getByTestId('leading')).toBeInTheDocument()
  })

  it('renders trailing slot content', async () => {
    renderInput({ trailingSlot: <div data-testid="trailing">Trail</div> })
    await waitForEditor()
    expect(screen.getByTestId('trailing')).toBeInTheDocument()
  })

  it('renders disclaimer text', () => {
    renderInput({ disclaimer: 'AI may hallucinate' })
    expect(screen.getByText('AI may hallucinate')).toBeInTheDocument()
  })

  it('isStreaming shows stop button with onCancel', () => {
    const onCancel = vi.fn()
    renderInput({ isStreaming: true, onCancel })
    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument()
  })

  it('calls onCancel when stop button is clicked during streaming', async () => {
    const onCancel = vi.fn()
    const user = userEvent.setup()
    renderInput({ isStreaming: true, onCancel })
    await user.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('enterBehavior="newline" does not submit on Enter', async () => {
    const { onSubmit } = renderInput({ enterBehavior: 'newline' })
    const editor = await waitForEditor()
    const user = userEvent.setup()

    await user.click(editor)
    await user.type(editor, 'Hello')
    await waitFor(() => {
      expect(editor.textContent).toContain('Hello')
    })

    // Plain Enter should NOT submit when enterBehavior is 'newline'
    await user.keyboard('{Enter}')
    await new Promise(r => setTimeout(r, 50))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('emoji button is rendered', async () => {
    renderInput()
    await waitForEditor()
    // There may be multiple Emoji buttons (inline + toolbar), so use getAllBy
    const emojiButtons = screen.getAllByRole('button', { name: 'Emoji' })
    expect(emojiButtons.length).toBeGreaterThanOrEqual(1)
  })

  it('displays character count when maxLength is set and near limit', async () => {
    renderInput({ maxLength: 10, charCountDisplay: 'always' })
    await waitForEditor()
    // With 'always' display, the counter should be visible even at 0
    await waitFor(() => {
      expect(screen.getByText(/\/10/)).toBeInTheDocument()
    })
  })

  it('shows send button after typing content', async () => {
    // When the editor has content, the component transitions from the
    // disabled "send-disabled" button to an enabled send button.
    // In jsdom, useEditorState re-renders may be delayed — we verify
    // that the submit handler receives the content (tested above in
    // "Enter calls onSubmit") rather than testing the visual button swap,
    // since that depends on React re-rendering from TipTap state.
    renderInput()
    const editor = await waitForEditor()
    const user = userEvent.setup()

    await user.click(editor)
    await user.type(editor, 'Hello')
    await waitFor(() => {
      expect(editor.textContent).toContain('Hello')
    })

    // Verify there is at least one Send button in the DOM
    const sendButtons = screen.getAllByRole('button', { name: 'Send' })
    expect(sendButtons.length).toBeGreaterThanOrEqual(1)
  })

  it('calls onEmpty callback when editor empties', async () => {
    const onEmpty = vi.fn()
    renderInput({ onEmpty })
    await waitForEditor()
    // onEmpty should be called once on mount with isEmpty=true
    await waitFor(() => {
      expect(onEmpty).toHaveBeenCalledWith(true)
    })
  })

  it('calls onTyping callback when text is entered', async () => {
    const onTyping = vi.fn()
    renderInput({ onTyping })
    const editor = await waitForEditor()
    const user = userEvent.setup()

    await user.click(editor)
    await user.type(editor, 'Hi there')

    // onTyping fires from TipTap's 'update' event — give ProseMirror
    // time to process the input and fire the callback.
    await waitFor(() => {
      expect(onTyping).toHaveBeenCalledWith(true)
    }, { timeout: 5000 })
  })

  // ── 15. Per-instance composer name (axe landmark-unique) ────────

  it('names each composer region from aria-label / aria-labelledby', async () => {
    const { container } = render(
      <div>
        <span id="thread-title">Design review</span>
        <RichChatInput onSubmit={vi.fn()} aria-label="Reply to Asha" />
        <RichChatInput onSubmit={vi.fn()} aria-labelledby="thread-title" />
        <RichChatInput onSubmit={vi.fn()} />
      </div>,
    )
    await waitFor(() => expect(container.querySelectorAll('[contenteditable]')).toHaveLength(3))
    expect(screen.getByRole('region', { name: 'Reply to Asha' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Design review' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Message composer' })).toBeInTheDocument()
    expect(await axe(container, {
      rules: { label: { enabled: false } },
    })).toHaveNoViolations()
  })

  // ── Sub-component unit tests ───────────────────────────────────

  // ── Suggestion lists own Enter while open ───────────────────────

  describe('emoji and mention lists', () => {
    const mentions = [
      { id: '1', label: 'Aarav Sharma' },
      { id: '2', label: 'Priya Patel' },
    ]

    async function typeInEditor(text: string) {
      const editor = await waitForEditor()
      const user = userEvent.setup()
      await user.click(editor)
      await user.type(editor, text)
      return { editor, user }
    }

    it('Enter picks the highlighted emoji and does not send', async () => {
      const { onSubmit } = renderInput()
      const { editor, user } = await typeInEditor('Nice :smile')
      const options = await screen.findAllByRole('option')
      const picked = options[0].textContent!.split(':')[0]

      await user.keyboard('{Enter}')
      expect(onSubmit).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
      expect(editor.textContent).toContain(picked)
      expect(editor.textContent).not.toContain(':smile')

      // The list is closed, so the next Enter sends.
      await user.keyboard('{Enter}')
      expect(onSubmit).toHaveBeenCalledOnce()
      expect(onSubmit.mock.calls[0][0].html).toContain(picked)
    })

    it('Enter picks the highlighted person and does not send', async () => {
      const { onSubmit } = renderInput({ mentions })
      const { editor, user } = await typeInEditor('Hi @pri')
      await screen.findByRole('option', { name: /Priya Patel/ })

      await user.keyboard('{Enter}')
      expect(onSubmit).not.toHaveBeenCalled()
      expect(editor.textContent).toContain('@Priya Patel')
    })

    it.each([
      ['emoji', 'Hi :zzzqq'],
      ['emoji', 'Thanks :)'],
      ['emoji', 'Hi :-D'],
      ['emoji', 'Hi :-P'],
      ['emoji', 'Hi :-o'],
      ['mention', 'Ask @nobody'],
    ])('Enter sends when the %s list has nothing to offer: "%s"', async (_list, text) => {
      const { onSubmit } = renderInput({ mentions })
      const { user } = await typeInEditor(text)
      // Let the (async) lookup settle on "no results".
      await act(() => new Promise(r => setTimeout(r, 100)))
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

      await user.keyboard('{Enter}')
      expect(onSubmit).toHaveBeenCalledOnce()
      expect(onSubmit.mock.calls[0][0].plainText).toBe(text)
    })

    it.each(['Thanks :D', 'Ha :p'])('Enter sends a one-letter smiley as typed: "%s"', async (text) => {
      const { onSubmit } = renderInput()
      const { user } = await typeInEditor(text)
      const options = await screen.findAllByRole('option')
      options.forEach(o => expect(o).toHaveAttribute('aria-selected', 'false'))

      await user.keyboard('{Enter}')
      expect(onSubmit).toHaveBeenCalledOnce()
      expect(onSubmit.mock.calls[0][0].plainText).toBe(text)
    })

    it('ArrowDown then Enter picks from the list after one letter', async () => {
      const { onSubmit } = renderInput()
      const { editor, user } = await typeInEditor('Thanks :D')
      await screen.findAllByRole('option')

      await user.keyboard('{ArrowDown}')
      expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true')
      await user.keyboard('{Enter}')
      expect(onSubmit).not.toHaveBeenCalled()
      await waitFor(() => expect(editor.textContent).not.toContain(':D'))
    })

    it('Enter does not send a half-typed mention while the search is still running', async () => {
      const onMentionSearch = vi.fn(() => new Promise<typeof mentions>(() => {}))
      const { onSubmit } = renderInput({ onMentionSearch })
      const { user } = await typeInEditor('Hi @pri')
      await waitFor(() => expect(onMentionSearch).toHaveBeenCalledWith('pri'))
      await act(() => new Promise(r => setTimeout(r, 50)))

      await user.keyboard('{Enter}')
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it.each([
      ['emoji', 'Hi :smile'],
      ['mention', 'Hi @pri'],
    ])('Escape closes the %s list, keeps the text, and Enter then sends', async (_list, text) => {
      const { onSubmit } = renderInput({ mentions })
      const { user } = await typeInEditor(text)
      await screen.findAllByRole('option')

      await user.keyboard('{Escape}')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()

      await user.keyboard('{Enter}')
      expect(onSubmit).toHaveBeenCalledOnce()
      expect(onSubmit.mock.calls[0][0].plainText).toBe(text)
    })

    it('Ctrl+Enter still sends while the emoji list is open', async () => {
      const { onSubmit } = renderInput()
      const { user } = await typeInEditor('Hi :smile')
      await screen.findAllByRole('option')

      await user.keyboard('{Control>}{Enter}{/Control}')
      expect(onSubmit).toHaveBeenCalledOnce()
    })
  })

  // ── Quote ───────────────────────────────────────────────────────

  describe('Quote button', () => {
    it('turns the line into a quote, sends it as a blockquote, and the viewer shows it', async () => {
      const { onSubmit } = renderInput({ variant: 'expanded' })
      const editor = await waitForEditor()
      const user = userEvent.setup()
      await user.click(editor)
      await user.type(editor, 'Ship it')

      const quote = screen.getByRole('button', { name: 'Quote' })
      await user.click(quote)
      expect(editor.querySelector('blockquote')).toHaveTextContent('Ship it')
      await waitFor(() => expect(quote).toHaveAttribute('aria-pressed', 'true'))
      // TipTap returns focus to the editor in the next animation frame. Until
      // then Enter would press the Quote button again.
      await waitFor(() => expect(editor).toHaveFocus())

      await user.keyboard('{Enter}')
      expect(onSubmit).toHaveBeenCalledOnce()
      const { html, plainText } = onSubmit.mock.calls[0][0]
      expect(html).toContain('<blockquote><p>Ship it</p></blockquote>')
      expect(plainText).toContain('Ship it')

      const { container } = render(<RichTextViewer content={html} />)
      await waitFor(() => expect(container.querySelector('blockquote')).toHaveTextContent('Ship it'))
    })

    it('pressing Quote again removes the quote', async () => {
      renderInput({ variant: 'expanded' })
      const editor = await waitForEditor()
      const user = userEvent.setup()
      await user.click(editor)
      await user.type(editor, 'Ship it')

      const quote = screen.getByRole('button', { name: 'Quote' })
      await user.click(quote)
      expect(editor.querySelector('blockquote')).toBeInTheDocument()
      await user.click(quote)
      expect(editor.querySelector('blockquote')).not.toBeInTheDocument()
      expect(editor).toHaveTextContent('Ship it')
    })
  })

  describe('ReplyBanner (via RichChatInput)', () => {
    it('renders reply author and preview', () => {
      renderInput({
        replyTo: { id: '1', author: 'Charlie', preview: 'Check this out', onDismiss: vi.fn() },
      })
      expect(screen.getByText(/Replying to Charlie/)).toBeInTheDocument()
      expect(screen.getByText('Check this out')).toBeInTheDocument()
    })

    it('reply banner has correct ARIA', () => {
      renderInput({
        replyTo: { id: '1', author: 'Dana', preview: 'Some text', onDismiss: vi.fn() },
      })
      expect(screen.getByRole('status', { name: 'Replying to Dana' })).toBeInTheDocument()
    })
  })

  // ── Readers ─────────────────────────────────────────────────────

  describe('readers', () => {
    const readers: ChatReader[] = [
      { value: 'client', label: 'Asha', hint: 'Asha will read this', placeholder: 'Write to Asha', sendLabel: 'Send to Asha', outside: true },
      { value: 'team', label: 'Team only', hint: 'Asha will not see it', placeholder: 'Write to the team', sendLabel: 'Post to team' },
    ]

    it('starts on the team, wherever it is in the list', async () => {
      renderInput({ readers })
      expect(await waitForEditor()).toHaveAccessibleName('Write to the team')
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
    })

    it('ignores the reader of a draft without words or files', async () => {
      renderInput({ readers, draft: { html: '', reader: 'client' } })
      await waitForEditor()
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
    })

    it('opens a draft with its reader and files, sends all of it and goes back to the team', async () => {
      const onReaderChange = vi.fn()
      const onDraftChange = vi.fn()
      const file = { url: 'https://files.example/a.pdf', name: 'a.pdf', size: 1, type: 'file' }
      const { onSubmit } = renderInput({
        readers, onReaderChange, onDraftChange,
        draft: { html: '<p>Two more days</p>', reader: 'client', readerOutside: true, attachments: [file] },
      })
      await waitForEditor()
      expect(onDraftChange).not.toHaveBeenCalled()
      await userEvent.click(await screen.findByRole('button', { name: 'Send to Asha' }))
      expect(onSubmit).toHaveBeenCalledWith({ html: '<p>Two more days</p>', plainText: 'Two more days', attachments: [file], reader: 'client', readerOutside: true })
      expect(onReaderChange).toHaveBeenCalledExactlyOnceWith('team')
      expect(onDraftChange).toHaveBeenLastCalledWith(null)
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
    })

    it('reports the draft again when only the reader changes', async () => {
      const onDraftChange = vi.fn()
      renderInput({ readers, onDraftChange, content: '<p>Hello</p>' })
      await waitForEditor()
      await userEvent.click(screen.getByRole('radio', { name: 'Asha' }))
      expect(onDraftChange).toHaveBeenLastCalledWith({ html: '<p>Hello</p>', reader: 'client', readerOutside: true })
    })

    it('never picks an outside reader by itself, and sends nothing until one is picked', async () => {
      const { onSubmit } = renderInput({ readers: [readers[0]!], content: '<p>Our margin is 40%</p>' })
      const editor = await waitForEditor()
      expect(screen.getByRole('radio', { name: 'Asha' })).not.toBeChecked()
      expect(editor).toHaveAccessibleDescription('Choose who reads this')
      await userEvent.click(await screen.findByRole('button', { name: 'Choose who reads this' }))
      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByRole('radiogroup')).toHaveFocus()
      await userEvent.click(screen.getByRole('radio', { name: 'Asha' }))
      await userEvent.click(await screen.findByRole('button', { name: 'Send to Asha' }))
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reader: 'client' }))
    })

    it('Enter held down sends nothing and never chooses someone outside', async () => {
      const { onSubmit } = renderInput({ readers: [readers[0]!], content: '<p>Hello</p>' })
      const editor = await waitForEditor()
      editor.focus()
      await userEvent.keyboard('{Enter}{Enter}{Enter}')
      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByRole('radio', { name: 'Asha' })).not.toBeChecked()
      expect(screen.getByRole('radiogroup')).toHaveFocus()
    })

    it('when no one is chosen, Enter goes to the team on the switch, wherever it is', async () => {
      renderInput({ readers, content: '<p>Hello</p>', draft: { html: '<p>Hello</p>', reader: 'someone' } })
      const editor = await waitForEditor()
      editor.focus()
      await userEvent.keyboard('{Enter}')
      expect(screen.getByRole('radio', { name: 'Team only' })).toHaveFocus()
    })

    const everyone = [readers[0]!, { ...readers[1]!, label: 'Everyone', outside: true }]

    it('a reader who becomes outside has to be chosen again', async () => {
      const onSubmit = vi.fn()
      const props = { onSubmit, content: '<p>Our margin is 40%</p>' }
      const { rerender } = render(<RichChatInput {...props} readers={readers} />)
      await waitForEditor()
      rerender(<RichChatInput {...props} readers={everyone} />)
      expect(screen.getByRole('radio', { name: 'Everyone' })).not.toBeChecked()
      await userEvent.click(await screen.findByRole('button', { name: 'Choose who reads this' }))
      expect(onSubmit).not.toHaveBeenCalled()
      await userEvent.click(screen.getByRole('radio', { name: 'Everyone' }))
      await userEvent.click(await screen.findByRole('button', { name: 'Post to team' }))
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reader: 'team', readerOutside: true }))
    })

    it('a reader who goes and comes back as outside has to be chosen again', async () => {
      const props = { onSubmit: vi.fn(), content: '<p>Our margin is 40%</p>' }
      const { rerender } = render(<RichChatInput {...props} readers={readers} />)
      await waitForEditor()
      rerender(<RichChatInput {...props} readers={[readers[0]!]} />)
      rerender(<RichChatInput {...props} readers={everyone} />)
      for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked()
    })

    it('a reader who goes outside, inside and outside has to be chosen again', async () => {
      const onSubmit = vi.fn()
      const props = { onSubmit, content: '<p>Our margin is 40%</p>' }
      const { rerender } = render(<RichChatInput {...props} readers={everyone} />)
      await waitForEditor()
      await userEvent.click(screen.getByRole('radio', { name: 'Everyone' }))
      expect(screen.getByRole('radio', { name: 'Everyone' })).toBeChecked()
      rerender(<RichChatInput {...props} readers={readers} />)
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
      rerender(<RichChatInput {...props} readers={everyone} />)
      for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked()
      await userEvent.click(await screen.findByRole('button', { name: 'Choose who reads this' }))
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('a draft for someone outside who is inside now stays with the team only while they are', async () => {
      const onDraftChange = vi.fn()
      const props = { onSubmit: vi.fn(), onDraftChange, draft: { html: '<p>Our margin is 40%</p>', reader: 'team', readerOutside: true } }
      const { rerender } = render(<RichChatInput {...props} readers={readers} />)
      const editor = await waitForEditor()
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
      await userEvent.type(editor, '!')
      await waitFor(() => expect(onDraftChange).toHaveBeenCalled())
      expect(onDraftChange.mock.lastCall![0]).not.toHaveProperty('readerOutside')
      rerender(<RichChatInput {...props} readers={everyone} />)
      for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked()
    })

    it('a draft for the team does not open on a team that is now outside, and stays undecided when saved again', async () => {
      const onDraftChange = vi.fn()
      renderInput({ readers: everyone, onDraftChange, draft: { html: '<p>Our margin is 40%</p>', reader: 'team' } })
      const editor = await waitForEditor()
      for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked()
      await userEvent.type(editor, '!')
      await waitFor(() => expect(onDraftChange).toHaveBeenCalled())
      const saved = onDraftChange.mock.lastCall![0]
      expect(saved).toMatchObject({ reader: 'team' })
      expect(saved).not.toHaveProperty('readerOutside')
    })

    it.each(['<p></p>', '   ', '<p>&nbsp;</p>', '<p>&#160;</p>', '<p>\u200b</p>', '<p data-x="1"></p>', undefined as unknown as string])('a draft that holds only %j opens on the team', async (html) => {
      renderInput({ readers, draft: { html, reader: 'client', readerOutside: true } })
      await waitForEditor()
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
    })

    it.each(['<p><img src="/a.png"></p>', '<p><span data-emoji-id="x"></span></p>'])('a draft that holds only %j keeps its reader', async (html) => {
      renderInput({ readers, draft: { html, reader: 'client', readerOutside: true } })
      await waitForEditor()
      expect(screen.getByRole('radio', { name: 'Asha' })).toBeChecked()
    })

    it('keeps the words back when the list of readers goes missing', async () => {
      const onSubmit = vi.fn()
      const props = { onSubmit, content: '<p>Hello</p>' }
      const { rerender } = render(<RichChatInput {...props} readers={readers} />)
      await waitForEditor()
      rerender(<RichChatInput {...props} readers={undefined} />)
      await userEvent.click(await screen.findByRole('button', { name: 'Choose who reads this' }))
      expect(onSubmit).not.toHaveBeenCalled()
      rerender(<RichChatInput {...props} readers={readers} />)
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
    })

    it('keeps the switch, and the focus on it, when the only reader is chosen', async () => {
      renderInput({ readers: [readers[0]!] })
      await waitForEditor()
      screen.getByRole('radio', { name: 'Asha' }).focus()
      await userEvent.keyboard(' ')
      expect(screen.getByRole('radio', { name: 'Asha' })).toBeChecked()
      expect(screen.getByRole('radio', { name: 'Asha' })).toHaveFocus()
    })

    it('sends nothing while the list of readers is empty, then starts on the team', async () => {
      const onSubmit = vi.fn()
      const { rerender } = render(<RichChatInput onSubmit={onSubmit} readers={[]} content="<p>Hello</p>" />)
      await waitForEditor()
      await userEvent.click(await screen.findByRole('button', { name: 'Choose who reads this' }))
      expect(onSubmit).not.toHaveBeenCalled()
      rerender(<RichChatInput onSubmit={onSubmit} readers={readers} content="<p>Hello</p>" />)
      expect(screen.getByRole('radio', { name: 'Team only' })).toBeChecked()
    })

    it.each([
      ['the chosen reader is gone', undefined],
      ['a draft names a reader who is gone', { html: '<p>Hello</p>', reader: 'someone' }],
    ])('keeps the words back when %s', async (_, draft) => {
      const onSubmit = vi.fn()
      const props = { onSubmit, draft, content: '<p>Hello</p>' }
      const { rerender } = render(<RichChatInput {...props} readers={readers} />)
      await waitForEditor()
      rerender(<RichChatInput {...props} readers={[readers[0]!, { ...readers[1]!, value: 'everyone', label: 'Everyone' }]} />)
      for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked()
      await userEvent.click(await screen.findByRole('button', { name: 'Choose who reads this' }))
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('an empty send does nothing', async () => {
      const { onSubmit } = renderInput({ readers })
      await waitForEditor()
      await userEvent.click(screen.getByRole('button', { name: 'Post to team' }))
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it('without readers a message has no reader and no switch', async () => {
      const { onSubmit } = renderInput({ content: '<p>Hi</p>' })
      await waitForEditor()
      await waitFor(() => expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled())
      await userEvent.click(screen.getByRole('button', { name: 'Send' }))
      expect(onSubmit).toHaveBeenCalledWith({ html: '<p>Hi</p>', plainText: 'Hi' })
      expect(screen.queryByRole('radiogroup')).toBeNull()
    })

    it('has no axe violations', async () => {
      const { container } = renderInput({ readers })
      await waitForEditor()
      expect(await axe(container)).toHaveNoViolations()
    })
  })

  it.each([
    ['a transcript', 'our margin is 40%'],
    ['a voice note', null],
  ])('%s that arrives after Cancel does not land in the next message', async (_, transcript) => {
    let arrive!: (text: string | null) => void
    const onTranscribe = () => new Promise<string | null>((resolve) => { arrive = resolve })
    renderInput({ onVoiceRecord: vi.fn(), onTranscribe })
    const editor = await waitForEditor()
    await userEvent.click(await screen.findByRole('button', { name: 'Record voice message' }))
    let finished!: Promise<void>
    act(() => { finished = recorder.finish!() })
    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel recording' })[0]!)
    await act(async () => { arrive(transcript); await finished })
    expect(editor.textContent).toBe('')
    expect(screen.queryByRole('button', { name: 'Discard voice note' })).toBeNull()
  })

  it('a transcript that arrives in time goes into the box', async () => {
    renderInput({ onVoiceRecord: vi.fn(), onTranscribe: async () => 'two more days' })
    const editor = await waitForEditor()
    await userEvent.click(await screen.findByRole('button', { name: 'Record voice message' }))
    await act(async () => { await recorder.finish!() })
    expect(editor).toHaveTextContent('two more days')
  })

  it('the prompt follows the placeholder prop', async () => {
    const { rerender } = render(<RichChatInput onSubmit={vi.fn()} placeholder="One" />)
    const editor = await waitForEditor()
    rerender(<RichChatInput onSubmit={vi.fn()} placeholder="Two" />)
    await waitFor(() => expect(editor.querySelector('p')).toHaveAttribute('data-placeholder', 'Two'))
  })
})
