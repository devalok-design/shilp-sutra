# LinkProvider

- Import: @devalok/shilp-sutra/shell/link-context
- Server-safe: No
- Category: shell

Tells shell components which link component to use, such as the one from Next.js.

Exports: LinkProvider, useLink

## Props

### LinkProvider
    component: ForwardRefComponent (e.g. Next.js Link, Remix Link)
    children: ReactNode

### useLink hook
    Returns: LinkComponent

## Defaults
    Without LinkProvider, shell components render plain `<a>` tags

## Example
```jsx
import Link from 'next/link'

<LinkProvider component={Link}>
  <Sidebar ... />
  <BottomNavbar ... />
</LinkProvider>
```

## Accessibility
- Draws nothing itself. Your link component has to render a real `<a>` with an `href`, or keyboard users can't reach it.
- Pass every other prop on to that `<a>`, including `aria-label`, `aria-current`, `className`, `onClick` and the ref. BottomNavbar uses `aria-current` to mark the current page.

## Do and don't
- **Do** spread the remaining props onto the `<a>`.
- **Do** call the `onClick` you are given as well as your own. BottomNavbar uses it to close the "More" sheet.
- **Don't** render a `<button>` or a `<div>` that navigates on click. Render an `<a>`.
- **Don't** mount it around one part of the app. Put it at the root, or a BottomNavbar outside it falls back to a plain `<a>`.

## Composability
- **The framework router bridge for all shell components.** Without LinkProvider, BottomNavbar renders plain `<a>` tags — that means full page reloads instead of client-side navigation. TopBar.UserMenu and AppCommandPalette don't use it. They call `onNavigate`.
- **Required setup:**
  ```tsx
  // Next.js
  import Link from 'next/link'
  <LinkProvider component={Link}>
    <App />
  </LinkProvider>
  ```
- **Place at app root** — above every shell component that renders nav links.
- **component must be forwardRef** (Next.js Link, Remix Link, react-router Link all qualify). Custom components need to forward ref + forward className + forward all anchor props.
- **Consumer components use `useLink()`** — returns the registered component or falls back to plain `<a>`. Your own components can consume this hook to integrate with the same router abstraction.
- **Most ui-category components don't consume LinkProvider** (StatCard and TableRowLink do) — they use `asChild` for router integration (e.g. `<Button asChild><NextLink ...>...</NextLink></Button>`). LinkProvider is shell-specific because shell components embed link arrays (can't use asChild per-item without breaking the data-driven API).

## Gotchas
- Without LinkProvider, shell components render plain `<a>` tags (full page reloads)
- Place at app root, wrapping all shell components that render navigation links
- The `component` prop must be a forwardRef component (Next.js Link, Remix Link, etc.)

## Changes
### v0.1.1
- **Added** Shell components decoupled from Next.js — replaced hard `next/link` import with polymorphic `LinkProvider`/`useLink` context

### v0.1.0
- **Added** Initial release (with hardcoded Next.js Link dependency)
