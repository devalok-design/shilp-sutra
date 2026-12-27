# LinkProvider

- Import: @devalok/shilp-sutra/shell/link-context
- Server-safe: No
- Category: shell

Tells the components that draw their own links which link component to use, such as the one from Next.js.

Exports: LinkProvider, useLink

## Props

### LinkProvider
    component: ForwardRefComponent (e.g. Next.js Link, Remix Link)
    children: ReactNode

### useLink hook
    Returns: LinkComponent

## Defaults
    Without LinkProvider, the components that use it render plain `<a>` tags

## Example
```jsx
import Link from 'next/link'

<LinkProvider component={Link}>
  <StatCard label="Open tasks" value="12" href="/tasks" />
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
- **These use it: BottomNavbar, StatCard, TableRowLink, the breadcrumbs in PageHeader, and the policy link in the consent banner and preferences.** Without LinkProvider they render plain `<a>` tags, so each click reloads the page. TopBar.UserMenu and AppCommandPalette call `onNavigate` instead. In Sidebar, pass your router's link with `asChild`.
- **Required setup:**
  ```tsx
  // Next.js
  import Link from 'next/link'
  <LinkProvider component={Link}>
    <App />
  </LinkProvider>
  ```
- **Place at app root**: above every component in that list. ConsentProvider draws the consent banner, so it goes inside LinkProvider.
- **component must be forwardRef** (Next.js Link, Remix Link, react-router Link all qualify). Custom components need to forward ref + forward className + forward all anchor props.
- **Consumer components use `useLink()`** — returns the registered component or falls back to plain `<a>`. Your own components can consume this hook to integrate with the same router abstraction.
- **Other components take your router's link with `asChild`**, such as `<Button asChild><NextLink ...>...</NextLink></Button>`. The ones that use LinkProvider build the link themselves from an `href`.

## Gotchas
- Without LinkProvider, links are plain `<a>` tags (full page reloads)
- Place it at the app root
- The `component` prop must be a forwardRef component (Next.js Link, Remix Link, etc.)

## Changes
### v0.1.1
- **Added** Shell components decoupled from Next.js — replaced hard `next/link` import with polymorphic `LinkProvider`/`useLink` context

### v0.1.0
- **Added** Initial release (with hardcoded Next.js Link dependency)
