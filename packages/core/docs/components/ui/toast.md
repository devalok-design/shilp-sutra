# Toast

- Import: @devalok/shilp-sutra/ui/toast
- Server-safe: No
- Category: ui

Short messages that appear over the page and leave on their own. Call them from anywhere with toast.success() and similar methods.

## API
    toast('Plain message')                    // no icon, no tint
    toast.message('Same as plain')            // alias for toast()
    toast.success('Saved!')                   // green check icon + green timer bar
    toast.error('Failed', { description })    // red X icon + red outline + red timer bar
    toast.warning('Disk low')                 // amber triangle icon + amber timer bar
    toast.info('New version')                 // blue info icon + blue timer bar
    toast.loading('Saving...')                // spinner, no timer bar, duration: Infinity
    toast.promise(asyncFn, { loading, success, error })  // dynamic messages
    toast.undo('Item deleted', { onUndo, duration? })    // 8s default, Undo action button
    toast.upload({ files, id?, onRetry?, onRemove? })    // upload toast with per-file progress
    toast.custom((id) => <MyComponent />, options)       // escape hatch
    toast.dismiss(id?)                                   // specific or all

## Options (all methods accept)
    id?: string
    description?: ReactNode
    action?: { label: string, onClick: () => void }
    cancel?: { label: string, onClick: () => void }
    duration?: number (ms, default 5000)
    showAccent?: boolean — deprecated, draws nothing. The bar at the left edge is gone

## Types
    UploadFile: { id, name, size (bytes), progress? (0-100), status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error', error?, previewUrl? }

## Utility
    formatFileSize(bytes) => string (B, KB, MB, GB)

## Example
```jsx
// Mount <Toaster /> once at root layout
import { toast } from '@devalok/shilp-sutra/ui/toast'

toast.success('Changes saved!')
toast.error('Upload failed', { description: 'File too large' })
toast.undo('Task deleted', { onUndo: () => restoreTask(id) })
```

## Accessibility
- Error toasts use the `alert` role and are read out at once. All others use `status` and wait for a pause.
- Focus stays where it was when a toast appears. Alt+T moves focus to the toasts, Tab reaches a button inside, and Escape goes back.
- The countdown stops while the pointer or keyboard focus is on a toast.
- A toast without a button closes after 5 seconds and can't be read again. Put anything people must see on the page as well.

## Do and don't
- **Do** use it to confirm something the person just did: "Changes saved".
- **Do** offer Undo with `toast.undo` instead of asking for confirmation first.
- **Don't** use it for an error people have to fix. Use Alert, next to the problem.
- **Don't** put a link or a step people need in a toast.

## Composability
- **Imperative API only** — `toast.success(...)`, `toast.error(...)`, etc. NO JSX invocation. This is by design (Sonner-based) — you call from event handlers, not render.
- **Requires Toaster mounted once** at app root. Without it, `toast.*` calls are no-ops. Render `<Toaster />` in the root layout, not inside route components.
- **toast.promise** orchestrates async flows: `toast.promise(fetch(...), { loading: 'Saving', success: 'Saved', error: 'Failed' })`. One toast, three states. Beats manually calling `.loading()` + `.success()`/`.error()`.
- **toast.undo** adds an inline Undo button with 8s default duration — pair with state management that supports reversal (soft-delete with restore, last-action redo).
- **toast.upload** is specifically for file-upload progress — per-file progress bars, retry on error, remove from list. Replaces the old `UploadProgress` composed component.
- **toast.custom** is the escape hatch — render arbitrary JSX. Use sparingly; prefer the typed methods for consistency.
- **Distinction from Alert/Banner:** Toast = transient, auto-dismissing, non-interactive-dismissible floating notification. Alert = inline in-flow announcement. Banner = page-level strip. Pick by persistence + position.

## Gotchas
- DO NOT use useToast() hook — it is deprecated, use imperative toast.* methods
- DO NOT use toast({ title, color }) object syntax — use toast.success('message') etc.
- DO NOT call toast() without <Toaster /> mounted at layout root
- Timer bar animates auto-dismiss countdown (hidden on loading toasts)
- Upload toast replaces the old UploadProgress composed component

## Changes
### Unreleased
- **Removed** The coloured bar at the left edge. `showAccent` is still accepted and draws nothing.

### v0.44.2
- **Changed** Colored left accent rail is now **off by default** (removed the AI-tell; status is carried by the typed icon + status-colored timer bar). Error toasts gain a faint `bg-error-2` surface tint. Opt back in with `showAccent: true`.

### v0.18.0
- **Changed** (BREAKING) Complete rewrite to Sonner-based imperative API
- **Fixed** Accent bar colors from step 7 to step 9 (decorative fills use solid step)

### v0.4.2
- **Changed** (BREAKING) `color="default"` renamed to `color="neutral"`

### v0.3.0
- **Changed** (BREAKING) `variant` prop renamed to `color` for semantic intent
- **Fixed** Close button now always visible (was hidden until hover)

### v0.1.0
- **Added** Initial release
- **Fixed** Toast now announces to screen readers (`role="status"`, `aria-live`)
