# DevadootIcon

- Import: @devalok/shilp-sutra/ai
- Server-safe: No
- Category: ai

The animated Devalok chakra glyph — the visual identity for the AI command system.
Uses fill-first animation (the gradient color *is* the animation, Gemini-style),
with a distinct state for idle, processing, responded, and error.

## Props
    state: "idle" | "processing" | "responded" | "error" — animation mode (default "idle")
    size: number — pixel size (default 20)
    className: string

## Defaults
    state defaults to "idle"
    size defaults to 20

## Example
```jsx
// Drive the icon from the agent lifecycle:
<DevadootIcon state={isThinking ? 'processing' : hasReplied ? 'responded' : 'idle'} size={24} />

// Error state:
<DevadootIcon state="error" />
```

## Accessibility
- Hidden from screen readers in every state. Write the state in text next to it, such as "Thinking" or "Something went wrong".
- With reduced motion it is a still icon. Idle, processing and responded then look the same, and error differs by its red colour only.

## Do and don't
- **Do** place it beside the agent's name or a status message.
- **Do** match `state` to what the agent is doing, and go back to `idle` when it is done.
- **Don't** use it alone as a button. Use IconButton with an `aria-label`, and pass the icon to it.
- **Don't** use it for ordinary loading. Use Spinner, which has its own text for screen readers.

## Composability
- **State-as-identity** — `idle` breathes pink↔rose slowly; `processing` sweeps a pink→purple→magenta gradient; `responded` pops once in size, then keeps pulsing between a brighter pink and the brand pink; `error` turns red and shakes once. Wire `state` to your agent's status.
- **Pairs with `CommandBar` / `AIConversation`** — commonly placed in the CommandBar (hero/floating) or as the agent header avatar in the conversation.
- **Exported from the `ai` barrel** — `import { DevadootIcon } from '@devalok/shilp-sutra/ai'` (no dedicated subpath).

## Gotchas
- Client component — mount inside a client boundary.
- `MotionProvider` is optional. Renders a static chakra when reduced-motion is set.
- Brand-locked colors (Devalok pink↔purple palette) — it's a brand asset, not a generic spinner. Use `Spinner` for neutral loading.

## Changes
### v0.49.0
- **Added** Component documentation (the AI layer is now covered by the docs gate).
