# ErrorDisplay

- Import: @devalok/shilp-sutra/composed/error-boundary
- Server-safe: No
- Category: composed

Catches render errors in a React tree and shows a recovery screen, with its own messages for 404, 403 and 500 responses.

## Props

### ErrorDisplay (the rendered UI — forwardRef<HTMLDivElement>, spreads div attrs)
    error: unknown (REQUIRED — Error object, status object, or string)
    onReset: () => void (optional — renders a "Try Again" button)
    actions: ReactNode (optional — custom recovery actions; replaces the default button)
    fullPage: boolean (default: true — center in a min-h-[60vh] region; false = inline)
    autoFocusReset: boolean (default: false — focus the recovery button on mount)

Note: the raw `error.message` is shown ONLY in development. In production, ErrorDisplay
shows the friendly status-mapped copy (404/403/500/default); the real message stays in
the dev-only stack-trace block.

### ErrorBoundary (class boundary — wrap a subtree)
    children: ReactNode (REQUIRED)
    onReset: () => void (optional — called after the boundary resets)
    onError: (error: unknown, info: React.ErrorInfo) => void (optional — wire Sentry/logging)
    resetKeys: unknown[] (optional — auto-reset when any value changes; react-error-boundary parity)
    fallback: (props: { error: unknown; onReset: () => void }) => ReactNode (optional — defaults to ErrorDisplay)

## Defaults
    fullPage: true

## Example
```jsx
<ErrorDisplay error={error} onReset={() => refetch()} />
```

## Accessibility
- ErrorDisplay has the `alert` role, so the message is announced when it replaces your content. Its title is an `<h2>`.
- The default fallback of ErrorBoundary moves focus to "Try Again".
- A custom `fallback` does not. Pass `autoFocusReset` to ErrorDisplay there, or focus drops to the page body. It has no effect with custom `actions`.
- After "Try Again" the button is gone and focus drops to the page body.

## Do and don't
- **Do** wrap separate sections in their own ErrorBoundary, with `fullPage={false}` in the fallback, so the rest of the page keeps working.
- **Do** send errors to your logging in `onError`. People see only the general message in production.
- **Don't** use it for an empty list or no search results. Use EmptyState.
- **Don't** use it for a mistake in a form field. Use FormHelperText with `state="error"`.

## Composability
- **Two exports** — `ErrorBoundary` catches render errors and shows `ErrorDisplay` by default. `ErrorDisplay` only renders the error UI; use it alone inside Next.js error.tsx or another boundary.
- **Auto-detects HTTP status codes** (404, 403, 500) when the `error` object has a `status` field — shows appropriate icon + message.
- **Dev-only stack trace:** Renders the stack trace only when `process.env.NODE_ENV === 'development'`. Production users see a clean error page.
- **onReset for retry:** Pass a callback that re-fetches / resets state. Commonly wired to a react-query `refetch` or router `replace(...)`.
- Composes with EmptyState for "no data" states (which aren't really errors) — use EmptyState for empty, and with `align="start"` for a list or panel that did not load. Use ErrorDisplay when a whole page or a crashed part failed.

## Gotchas
- Auto-detects HTTP status codes (404, 403, 500) and shows appropriate icon/message
- Shows stack trace in development mode only
- The import path `error-boundary` exports both `ErrorBoundary` and `ErrorDisplay`

## Changes
### v0.18.0
- **Added** ErrorBoundary tests (13 new tests)

### v0.1.0
- **Added** Initial release
