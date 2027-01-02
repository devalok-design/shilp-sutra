# Chat

- Import: @devalok/shilp-sutra/ui/chat
- Server-safe: No (MessageList, Message, MessageInput, TypingIndicator use Framer Motion); DateSeparator and UnreadSeparator are server-safe
- Category: ui

Seven primitives for building chat interfaces: MessageList, Message (compound), SystemMessage, MessageInput, DateSeparator, UnreadSeparator, TypingIndicator.

---

## MessageList

Scrollable container with auto-scroll, load-more, empty state, and "N new" floating pill.

### Props
    autoScroll: boolean — auto-scroll to bottom on new content (default: true)
    newMessageCount: number — count shown in floating pill (default: 0)
    onScrollToBottom: () => void — called when user clicks the "N new" pill
    onLoadMore: () => void — called when user scrolls near top
    loadingMore: boolean — shows spinner at top (default: false)
    emptySlot: ReactNode — content when there are no children
    headerSlot: ReactNode — content above the scroll container (e.g. channel name)
    scrollToBottomSlot: ReactNode — reserved slot for custom scroll-to-bottom button
    children: ReactNode (REQUIRED)

### Example
```jsx
<MessageList autoScroll onLoadMore={loadMore} loadingMore={loading} newMessageCount={3} onScrollToBottom={markRead}>
  {messages.map(m => <Message key={m.id}>...</Message>)}
</MessageList>
```

---

## Message (Compound)

Compound component: `Message`, `Message.Avatar`, `Message.Content`, `Message.Author`, `Message.Body`, `Message.EditableBody`, `Message.Undo`, `Message.Reactions`, `Message.Actions`, `Message.Action`.

### Message (root) Props
    variant: "flat" | "bubble" (default: "flat")
    placement: "start" | "end" (default: "start")
    highlight: "mention" | "internal" — "mention" styles in-content @tokens (any <span class="mention">) so they tint (accent-2/accent-11); the row itself stays flat. "internal" is a note that only the team reads: set in from both sides, smaller, never in a bubble, and Message.Author adds "to the team" to the name. Both also expose a `data-highlight` attribute hook.
    grouped: boolean — hides avatar/author for consecutive messages (default: false)
    deleted: boolean — renders deleted placeholder (default: false)
    deletedText: string (default: "This message was deleted")

### Message.Avatar Props
    src: string | null — avatar image URL
    fallback: string — initials text
    icon: ReactNode — custom icon instead of avatar
    size: "sm" | "md" (default: "md"; "sm" in a highlight="internal" message)
    children: ReactNode — fully custom avatar slot

### Message.Author Props
    name: string (REQUIRED)
    badge: ReactNode
    audience: string | null — who reads the message, after the name: "Dev to the team". A highlight="internal" message says "to the team" by itself; pass your own words to translate it, or null to leave it out
    timestamp: Date
    formattedTimestamp: string — pre-formatted timestamp (overrides timestamp)
    timestampFormat: (date: Date) => string — custom formatter

### Message.Body Props
    children: ReactNode (REQUIRED)

### Message.EditableBody Props
    content: string (REQUIRED)
    onSave: (newContent: string) => void (REQUIRED)
    onCancel: () => void
    canEdit: boolean (default: false)
    renderContent: (content: string) => ReactNode — custom render for display mode

### Message.Undo Props
The seconds in which a message can still be taken back. Put it under the message.

    to: string (REQUIRED) — who the message goes to: "Asha"
    sendsAt: Date (REQUIRED) — when the message goes; the server holds it until then
    onUndo: () => void (REQUIRED)
    undoLabel: string (default: "Undo")
    formatWait: (to: string, seconds: number) => string (default: "Goes to Asha in 8 seconds")

### Message.Reactions Props
    reactions: { emoji: string; count: number; reacted: boolean }[] (REQUIRED)
    onReact: (emoji: string) => void (REQUIRED)

### Message.Content Props
    children: ReactNode (REQUIRED)
    className: string

### Message.Actions Props
    children: ReactNode (REQUIRED)
    delay: number — hover reveal delay in ms (default: 100)

### Message.Action Props
    icon: IconProps["icon"] (REQUIRED) — pass the Tabler component reference, e.g. `IconReply` (not `<IconReply />`)
    label: string (REQUIRED)
    onClick: () => void (REQUIRED)
    variant: "default" | "danger" (default: "default")

### Example
```jsx
<Message variant="flat" highlight="mention">
  <Message.Avatar src={user.photo} fallback="JD" />
  <Message.Content>
    <Message.Author name="Jane Doe" timestamp={new Date()} badge={<Badge>Admin</Badge>} />
    <Message.Body>Hello, world!</Message.Body>
    <Message.Reactions reactions={reactions} onReact={handleReact} />
    <Message.Actions>
      <Message.Action icon={IconReply} label="Reply" onClick={handleReply} />
      <Message.Action icon={IconTrash} label="Delete" onClick={handleDelete} variant="danger" />
    </Message.Actions>
  </Message.Content>
</Message>
```

---

## SystemMessage

Inline system event or alert message (e.g. "Alice joined the channel").

### Props
    icon: ReactNode — custom icon
    timestamp: string — ISO timestamp string
    variant: "event" | "alert" (default: "event")
    children: ReactNode (REQUIRED)

### Example
```jsx
<SystemMessage>Alice joined the channel</SystemMessage>
<SystemMessage variant="alert" timestamp="2026-03-26T10:00:00Z">Connection lost</SystemMessage>
```

---

## MessageInput

Auto-resizing textarea with send/stop buttons, streaming support, and slot-based extensibility.

### Props
    onSubmit: (text: string) => void (REQUIRED)
    placeholder: string (default: "Type a message...")
    disabled: boolean (default: false)
    isStreaming: boolean — shows stop button instead of send (default: false)
    onCancel: () => void — called when stop button is clicked
    leadingSlot: ReactNode — content before the textarea (e.g. attachment button)
    trailingSlot: ReactNode — content after the send button
    disclaimer: string — centered text below the input (e.g. "AI can make mistakes")
    sendIcon: ReactNode — custom send icon

### Example
```jsx
<MessageInput
  onSubmit={handleSend}
  isStreaming={streaming}
  onCancel={handleStop}
  disclaimer="AI can make mistakes"
/>
```

---

## DateSeparator

Horizontal rule with a formatted date label.

### Props
    date: Date | string (REQUIRED)
    format: (date: Date) => string — custom date formatter (overrides locale/timeZone)
    locale: string — BCP 47 locale for the default label's month name (default 'en-US')
    timeZone: string — IANA time zone for the "Today"/"Yesterday" day-boundary comparison and formatting (default: browser's local time zone)
    className: string

### Example
```jsx
<DateSeparator date={new Date()} />
<DateSeparator date="2026-03-25" format={(d) => d.toLocaleDateString()} />
<DateSeparator date={new Date()} locale="fr-FR" timeZone="Europe/Paris" />
```

---

## UnreadSeparator

Accent-colored horizontal rule marking the unread boundary.

### Props
    label: string (default: "NEW")
    count: number — prepended to label (e.g. "5 NEW")
    className: string

### Example
```jsx
<UnreadSeparator />
<UnreadSeparator count={5} />
```

---

## TypingIndicator

Animated bouncing dots with a text description of who is typing.

### Props
    users: { name: string; image?: string }[] (REQUIRED)
    className: string

### Example
```jsx
<TypingIndicator users={[{ name: 'Alice' }]} />
<TypingIndicator users={[{ name: 'Alice' }, { name: 'Bob' }]} />
```

---

## Accessibility
- MessageList is a `log`, so new messages are announced without moving focus. TypingIndicator is a `status`, and `SystemMessage variant="alert"` is announced at once.
- In MessageInput, Enter sends and Shift+Enter adds a line. Focus stays in the field. The field is named by `placeholder`.
- Pressing Send with the keyboard disables the button, and focus is lost to the page. Move it back to the field in `onSubmit`. The `ref` is the wrapper, so find the `textarea` inside it.
- `Message.Actions` shows on hover, and when focus is inside the message. On a touch screen it stays hidden until then.
- `Message.Undo` is read once, with the seconds at that moment, and only inside a live region such as MessageList. The countdown is not read. If the time runs out while focus is on Undo, focus stays at the message.
- `Message.EditableBody` opens with Enter or Space. Enter saves and Escape cancels. Leaving the field also saves.

## Do and don't
- **Do** say who wrote each message. With `variant="bubble"` or `grouped`, put the name in VisuallyHidden, since the side, the colour and the gap don't reach a screen reader.
- **Do** write a `placeholder` that works as the field's name: "Message Asha".
- **Don't** use `SystemMessage variant="alert"` for everyday events, because it interrupts. Use the default `event`.
- **Do** keep `Message.Author` in a `highlight="internal"` message. Its "to the team" is what says who reads the note; with `grouped` it stays for screen readers.
- **Don't** send from `Message.Undo`. It only shows the wait: hold the message on the server until `sendsAt`, or a closed tab loses it.

## Composability
- **Chat is a kit of 7 primitives, not a monolithic ChatWindow.** Compose MessageList (scroll container) + Message/SystemMessage (row variants) + DateSeparator/UnreadSeparator (visual dividers) + MessageInput (composer) + TypingIndicator (presence).
- **Message is a compound component** — `Message.Avatar`, `Message.Content`, `Message.Author`, `Message.Body`, `Message.Reactions`, `Message.Actions`, `Message.Action`. Arrange them to match your design; most layouts only need Avatar + Content (with Author + Body inside).
- **Message.Actions reveal on hover**, and when focus is inside the message — ONLY works when Actions is nested inside a Message root. If you want a custom action bar, do it differently.
- **MessageList ARIA:** `role="log" + aria-live="polite"` — screen readers announce new messages automatically. Don't manually add aria-live to children.
- **grouped mode:** For consecutive messages from the same user, set `grouped={true}` to hide the avatar and author (typical chat UI pattern). Logic for "same user as previous" is consumer-side.
- **MessageInput is specifically for chat** — auto-resizing textarea (up to 160px), Enter-to-send, Shift+Enter-for-newline, streaming support. For richer composition (formatting, attachments), use RichChatInput from composed (built on top of this + TipTap).
- **TypingIndicator** accepts multiple users — handles pluralization of the "is/are typing" label automatically.

## Gotchas
- Give every direct child of `MessageList` its own `key`, including a lone `DateSeparator` or `SystemMessage`. The list animates its children, and React warns about duplicate keys without them.
- MessageList uses `role="log"` with `aria-live="polite"` — screen readers announce new messages
- Message entrance animations use Framer Motion springs — AnimatePresence wraps children in MessageList
- `grouped` hides avatar and author — use for consecutive messages from the same user
- MessageInput sends on Enter (Shift+Enter for newline) — textarea auto-resizes up to 160px
- TypingIndicator renders nothing when `users` is empty
- Message.Actions toolbar is hidden by default (opacity-0) — it reveals on hover of the parent Message root, or when focus is inside it. Only works when Actions is inside a Message root.
- Message.Content is the flex column wrapper for Author + Body — required for proper layout in flat variant
- DateSeparator's default formatter shows "Today", "Yesterday", or "Mon DD" / "Mon DD, YYYY"

## Changes
### Unreleased
- **Added** `Message.Undo`: "Goes to Asha in 8 seconds" with an Undo button.
- **Added** `audience` on `Message.Author`.
- **Changed** `highlight="internal"` has no tint. The note is set in, smaller and without a bubble, and says "to the team" after the name.
- **Changed** A bubble has an outline, so it shows on a white page and in high contrast.
- **Added** `DateSeparator` gained `locale?: string` and `timeZone?: string` props — the default label previously always used `en-US` month names and the browser's local time zone.

### v0.29.0
- **Added** Initial release — 7 chat primitives (MessageList, Message, SystemMessage, MessageInput, DateSeparator, UnreadSeparator, TypingIndicator)
