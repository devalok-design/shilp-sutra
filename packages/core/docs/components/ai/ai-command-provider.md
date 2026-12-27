# AICommandProvider

- Import: @devalok/shilp-sutra/ai/ai-command-provider
- Server-safe: No
- Category: ai

Context provider for the AI command system. Supplies custom block renderers, the
action handler, and the agent identity to `AIConversation` / `BlockRenderer` below
it, so you configure them once instead of threading props through every message.
Ships a `useAICommand()` hook to read the context.

## Props
    children: ReactNode (required)
    customBlocks: Record<string, ComponentType<BlockComponentProps>> — custom block-type renderers available to all descendants
    onAction: (actionId: string, type: "confirm" | "cancel" | "undo") => void — default action handler for descendant blocks
    agent: { name: string, icon?: IconInput } — default agent identity for assistant messages

## Example
```jsx
<AICommandProvider
  agent={{ name: 'Devadoot', icon: <IconSparkles /> }}
  customBlocks={{ chart: ChartBlock }}
  onAction={(id, type) => handleAction(id, type)}
>
  <AIConversation messages={messages} />
</AICommandProvider>

// Read the context in a descendant:
function MyBlock() {
  const ctx = useAICommand() // { customBlocks, onAction, agent } | null
  // ...
}
```

## Accessibility
- Draws nothing itself. AIConversation puts custom blocks inside a polite live region, so their text is read out when they appear.
- A custom block has to bring its own names, keyboard support and reduced motion. Build it from components in this library to get most of that.

## Do and don't
- **Do** give a chart or progress block a text label that states the value, such as "Pages laid out: 45 of 60".
- **Do** set `agent.name`, since it is the text that marks a message as the assistant's.
- **Don't** make a custom block for a yes or no question. Use the built-in `confirm` block.
- **Don't** put `role="alert"` on a custom block that only informs. Use the built-in `info` block.

## Composability
- **Configure once** — set `customBlocks`, `onAction`, and `agent` here; `AIConversation` and `BlockRenderer` read them via context. Per-component props still win over the context (prop overrides provider).
- **`useAICommand()`** — returns the context (`{ customBlocks, onAction, agent }`) or `null` when no provider is mounted. Custom blocks can use it to reach the shared action handler.
- **Optional** — `AIConversation`/`BlockRenderer` work without a provider if you pass their props directly; the provider is a convenience for app-wide config.

## Gotchas
- Client component — mount inside a client boundary.
- `useAICommand()` returns `null` (not a throw) when there's no provider — guard for it in custom blocks.

## Changes
### v0.49.0
- **Added** Component documentation (the AI layer is now covered by the docs gate).
