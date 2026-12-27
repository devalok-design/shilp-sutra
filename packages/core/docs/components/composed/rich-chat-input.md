# RichChatInput

- Import: @devalok/shilp-sutra/composed/rich-chat-input
- Server-safe: No
- Category: composed

Compact rich text chat input for unified human+AI workspaces. Built on TipTap.

## Props

### RichChatInputProps
    onSubmit: (message: RichChatInputMessage) => void (REQUIRED)
    placeholder: string (default: "Type a message...")
    disabled: boolean (default: false)
    aria-label: string — names the composer region (a landmark) for screen readers; give each composer on a page its own (default: "Message composer")
    aria-labelledby: string — id of a visible element that names the composer region; wins over aria-label
    content: string — initial HTML (not reactive; use for message editing)
    readers: ChatReader[] — who a message can go to; shows a switch above the box, and the prompt, the line beside the switch and the send button name the chosen reader
    readersLabel: string — accessible name of the switch (default: "Who reads this")
    chooseReaderLabel: string — shown beside the switch and on the send button while no reader is chosen (default: "Choose who reads this")
    onReaderChange: (reader: string) => void — the switch was used, or the composer went back to the team
    draft: RichChatInputDraft — unsent message to start with (not reactive; give each conversation its own key); wins over content
    onDraftChange: (draft: RichChatInputDraft | null) => void — runs while a message is written; null when the box is empty or the message is sent
    variant: 'compact' | 'expanded' | 'minimal' | 'inline' (default: 'compact')
    enterBehavior: 'send' | 'newline' (default: 'send')
    maxLength: number — enables character counter
    charCountDisplay: 'always' | 'focus' | 'near-limit' | 'hidden' (default: 'near-limit')
    mentions: MentionItem[] — static list for @mention autocomplete
    onMentionSearch: (query: string) => Promise<MentionItem[]> — async search
    onMentionSelect: (item: MentionItem) => void
    onFileUpload: (file: File) => Promise<{ url: string; name: string; size: number }>
    onImageUpload: (file: File) => Promise<string>
    slashCommands: SlashCommandGroup[] — enables / command palette
    onVoiceRecord: (audio: Blob, duration: number) => void
    onTranscribe: (blob: Blob, duration: number) => Promise<string | null> — transcribe after recording; return null to attach as a voice note
    maxDuration: number — max voice-recording seconds
    replyTo: { id: string; author: string; preview: string; onDismiss: () => void } — reply banner above the input
    onTyping: (isTyping: boolean) => void — typing indicator callback
    onEmpty: (isEmpty: boolean) => void
    isStreaming: boolean (default: false) — shows stop button instead of send
    onCancel: () => void — called when stop button is clicked
    leadingSlot: ReactNode — rendered above the editor
    trailingSlot: ReactNode — rendered below the toolbar
    disclaimer: string — small text below the input
    toolbar: boolean | ChatToolbarItem[] | ReactNode (default: true) — true = default toolbar, array = whitelist, ReactNode = custom, false = hidden
    actionButton: ReactNode | false — custom left-side button (replaces the default attach button; false hides it)
    emojiSet: 'native' | 'apple' | 'google' | 'twitter' | 'facebook' (default: 'native')
    onSchedule: (message: RichChatInputMessage, scheduledAt: Date) => void — if set, a schedule button appears next to send
    sendOptions: Array<{ label: string; icon?: ComponentType<{ className?: string }>; onSelect: () => void }> — split-send dropdown options

RichChatInputMessage: { html: string; plainText: string; attachments?: Array<{ url: string; name: string; size: number; type: string }>; voiceNote?: { blob: Blob; duration: number }; reader?: string; readerOutside?: boolean }

ChatReader: { value: string; label: string; hint: string; placeholder: string; sendLabel: string; outside?: boolean }

RichChatInputDraft: { html: string; reader?: string; readerOutside?: boolean; attachments?: Array<{ url: string; name: string; size: number; type: string }> }

ChatToolbarItem: 'bold' | 'italic' | 'underline' | 'strike' | 'highlight' | 'code' | 'bulletList' | 'orderedList' | 'blockquote' | 'link' | 'mention' | 'emoji' | 'slash'

MentionItem: { id: string; label: string; avatar?: string }

SlashCommand: { id: string; label: string; description?: string; icon?: ComponentType; action: (editor: Editor) => void }

SlashCommandGroup: { label: string; commands: SlashCommand[] }

## Variants
- `compact` (default) — 2-3 lines, toolbar opens from the "Show formatting" button
- `expanded` — 5+ lines, always-visible toolbar, suited for AI prompts
- `minimal` — single line, toolbar opens from the "Show formatting" button
- `inline` — 40px min-height, toolbar opens above the text from the "Show formatting" button; for tight inline composers

## Example
```jsx
<RichChatInput
  onSubmit={(message) => sendMessage(message.html)}
  mentions={teamMembers}
  onFileUpload={uploadFile}
  slashCommands={[{ label: 'Actions', commands: [...] }]}
/>

<RichChatInput
  variant="expanded"
  onSubmit={handleSubmit}
  maxLength={2000}
  disclaimer="AI-generated content may be inaccurate."
/>

<RichChatInput
  variant="minimal"
  enterBehavior="newline"
  onSubmit={handleReply}
/>
```

## Accessibility
- The composer is a region named "Message composer". Pass `aria-label` or `aria-labelledby` when a page has more than one. The text box inside is named by `placeholder`.
- Enter sends and Shift+Enter starts a new line. With `enterBehavior="newline"`, Ctrl+Enter or Cmd+Enter sends.
- Typing `@` opens the mention list. Up and Down arrows move, Enter picks and Escape closes. The highlighted name is not announced.
- Typing `:` and two or more letters lists emoji and highlights the first match, and Enter picks it. After one letter nothing is highlighted, so `:D` is sent as typed; an arrow key moves into the list. The highlighted emoji is not announced.
- When the `@` or `:` list has no match, Enter does what it normally does.
- The Emoji button opens a picker and leaves focus in the text box, so the picker is hard to reach by keyboard.
- Except in `expanded`, the formatting buttons stay in the Tab order while they are hidden. Pass `toolbar={false}` if you don't need them.

## Do and don't
- **Do** write a placeholder that says what to type, since it is also the name: "Reply to Asha".
- **Do** set `isStreaming` with `onCancel` while a reply is coming in, so people can stop it.
- **Don't** use it for long documents or notes. Use RichTextEditor.
- **Don't** rely on the character counter alone. It is not announced, so state the limit in text near the composer.

## Composability
- **Chat-specific TipTap editor** — purpose-built for AI + human messaging. Built on RichTextEditor primitives but pre-configured for the chat UX (auto-resize, Enter-to-send, inline toolbar).
- **Variant drives the UX envelope:**
  - `compact` — 2-3 line inline (chat bubble composer)
  - `expanded` — 5+ lines with always-visible toolbar (AI prompt input)
  - `minimal` — single line, toolbar behind a button (reply composer, quick comment)
- **Toolbar is opt-in per feature:** Icons only appear when their corresponding handler/prop is set. `onFileUpload` → attach button appears. `slashCommands` → slash button appears. `mentions` or `onMentionSearch` → @ button appears.
- **Composes with Message from ui/chat:** RichChatInput is the composer; Message is the read-only render of the message after send. Use them together for a complete chat UX (RichChatInput at the bottom, MessageList above).
- **TipTap is bundled** — no need to install `@tiptap/*` directly.
- **For general rich text editing** (not chat — long-form docs, notes), use RichTextEditor instead.
- **isStreaming + onCancel** — when the receiving side is streaming a response, show a stop button in place of send. Standard AI chat pattern.

## Team notes and client messages in one box
```jsx
const readers = [
  { value: 'client', label: 'Asha', hint: 'Asha will read this', placeholder: 'Write to Asha', sendLabel: 'Send to Asha', outside: true },
  { value: 'team', label: 'Team only', hint: 'Asha won’t see it', placeholder: 'Write to the team', sendLabel: 'Post to team' },
]

<RichChatInput
  key={chatId}
  readers={readers}
  draft={drafts[chatId]}
  onDraftChange={(draft) => saveDraft(chatId, draft)}
  // Test for the client by name, so that anything else stays inside the team.
  onSubmit={(message) => (message.reader === 'client' ? sendToClient(chatId, message) : postToTeam(chatId, message))}
/>
```

- **It starts with the team and goes back to the team** after every message, sent or scheduled. The team is the first reader without `outside`.
- **It never picks an `outside` reader.** While the list is empty, when it holds only outside readers, or when the chosen reader is no longer in it or has become `outside`, nothing can be sent until someone is chosen. Pass `readers={[]}` while the readers load, not `undefined`: a box that has had no readers yet sends without one.
- **A draft keeps its reader.** A draft without words or files does not, so an empty box opens on the team. Save `readerOutside` with it: a draft for someone outside opens on them only when it is `true`.
- **Give each chat its own `key`.** `draft` is read once. Without a new `key` the words and the reader of one chat stay in the box when another chat opens, and can be sent there.
- **Files, voice notes and scheduled messages follow `message.reader`.** `onFileUpload` runs when the file is picked, before the reader is final. Upload it as private, and open it for `message.reader` in `onSubmit`. `onVoiceRecord` and `sendOptions[].onSelect` get no reader, so do not send from them. A voice note is not part of the draft.
- **Check the reader on the server too.** The switch tells people who reads a message; it does not guard anything.
- Show the messages with [Message](../ui/chat.md): `highlight="internal"` for the team, `Message.Undo` for the seconds in which a message can be taken back.

## Gotchas
- Tiptap is bundled — no need to install `@tiptap/*` packages separately
- Enter sends by default; use `enterBehavior="newline"` for long-form composition (Cmd/Ctrl+Enter always sends)
- `maxLength` enables both a character limit and the visual counter in the toolbar
- File/image upload buttons only appear when the corresponding handler is provided
- Slash command button only appears when `slashCommands` is provided
- Mention button only appears when `mentions` or `onMentionSearch` is provided

## Changes
### Unreleased
- **Added** `readers`, `readersLabel`, `chooseReaderLabel` and `onReaderChange`: one box for team notes and messages to a client. The message carries `reader`.
- **Added** `draft` and `onDraftChange`.
- **Fixed** A transcript that arrives after Cancel no longer lands in the next message.
- **Fixed** A box that opens with `content` can send it at once. Before, the Send button stayed off until the first click or key.
- **Fixed** The prompt follows a changed `placeholder`.
- **Changed** A quote has a quotation mark and a small indent. The line down its side and the italics are gone.

### v0.33.0
- **Added** Custom EmojiNode with spritesheet rendering — `emojiSet` prop
- **Added** `onSchedule` prop — schedule send with smart presets + DateTimePicker, SplitButton UX
- **Added** `actionButton` prop — composable left-side button (replaces default attach, or pass false to hide)
- **Added** Animated mic ↔ send button transitions (AnimatePresence)
- **Changed** Voice recording buttons from outline to soft variant
- **Fixed** ToolbarButton width for custom-width buttons (e.g. "Refine" with text label)

### v0.32.0
- Initial release
