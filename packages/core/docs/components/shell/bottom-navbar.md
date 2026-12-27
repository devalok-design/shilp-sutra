# BottomNavbar

- Import: @devalok/shilp-sutra/shell/bottom-navbar
- Server-safe: No
- Category: shell

A tab bar fixed to the bottom of mobile screens, with a "More" sheet for the items that do not fit.

## Props
    currentPath?: string (optional)
    user?: BottomNavbarUser | null (drives per-item role gating, optional)
    primaryItems?: BottomNavItem[] (max 4 recommended, optional)
    moreItems?: BottomNavItem[] (overflow items in "More" sheet, optional)
    indicator?: 'pill' | 'underline' | 'tint' | 'none' (a shape for the active item; default 'none')
    labelVisibility?: 'always' | 'selected'
    className?: string

BottomNavItem: { title: string, href: string, icon: IconInput, activeIcon?: IconInput, exact?: boolean, badge?: number, roles?: string[], canView?: (user: BottomNavbarUser | null) => boolean }
BottomNavbarUser: { name: string, role?: string }

## Defaults
    currentPath: '/'
    user: null
    primaryItems: []
    moreItems: []
    indicator: 'none'
    labelVisibility: 'always'

## Example
```jsx
<BottomNavbar
  currentPath="/dashboard"
  primaryItems={[
    { title: 'Home', href: '/', icon: <IconHome /> },
    { title: 'Tasks', href: '/tasks', icon: <IconChecklist /> },
  ]}
/>
```

## Accessibility
- Renders a `<nav>` named "Mobile navigation". Each item is a link named by its `title`, and the current one has `aria-current="page"`.
- Each item is one Tab stop, and Enter follows its link.
- The badge count is not part of the link's name, so a screen reader hears "Tasks" and not "3". Show the count on the page it leads to as well.
- "More" opens a Sheet. Escape closes it and focus goes back to the "More" button.
- Items are 64px tall. With reduced motion, the indicator changes place without sliding.

## Do and don't
- **Do** use one short word per label. Long labels are cut off.
- **Do** add padding to the bottom of the page, so the fixed bar doesn't cover the last item.
- **Don't** put a badge on an item in `moreItems`. The sheet doesn't show it. Move that item to `primaryItems`.
- **Don't** use it for actions such as "New task". Every item is a link. Use Button on the page.

## Composability
- **Mobile-only bottom nav** — fixed to bottom of viewport. Desktop should use Sidebar instead.
- **Responsive switch pattern:** Use `useIsMobile()` hook to conditionally render Sidebar (desktop) or BottomNavbar (mobile). Example:
  ```jsx
  const isMobile = useIsMobile()
  return isMobile ? <BottomNavbar ... /> : <Sidebar ... />
  ```
- **Primary vs overflow:** `primaryItems` (max 4) for the always-visible slots; `moreItems` go into a "More" sheet that opens on tap. Don't exceed 4 primary — the bar becomes cramped.
- **Router integration via LinkProvider:** Each nav item is rendered using the framework-specific Link component registered in LinkProvider. Without LinkProvider, you get full-page reloads on tap.
- **Badge numbers** cap at 99+ (composes the `Badge` primitive).
- **Role gating:** each item may declare `roles: string[]` (shown only when `user.role` matches) or a `canView(user)` predicate for arbitrary logic (`canView` wins). Items with neither are always visible. Gating applies to both `primaryItems` and `moreItems`.
- **Overflow sheet:** the "More" surface is the DS `Sheet` (`side="bottom"`) — it inherits focus trap, scroll lock, return-focus, and `aria-modal`; the trigger is wired with `aria-haspopup`/`aria-controls` automatically.
- **Indicator (animated):** the active indicator slides to the selected item (shared-element `layoutId`) and fades in on first appearance. Modes: `none` (default: the filled `activeIcon` and heavier words, and the other items step back), `pill` (grey pill behind the icon), `underline` (top accent bar), `tint` (grey block over the whole active cell). `labelVisibility="selected"` shows labels only for the active item.
- **Filled-when-active:** set `activeIcon` on an item (e.g. a Tabler `*Filled` variant) to swap the icon for a filled version while it's the active route; falls back to `icon`.
- **Not for desktop:** The viewport-fixed positioning + touch-optimized sizing don't translate well to desktop. It already hides itself from the `md` breakpoint up.

## Gotchas
- Designed for mobile viewports — fixed to bottom of screen
- Max 4 `primaryItems` recommended; overflow goes in `moreItems` shown in a "More" sheet
- Use with `useIsMobile()` hook to conditionally render instead of Sidebar
- Requires LinkProvider for framework-specific link components (e.g., Next.js Link)

## Changes
### Unreleased
- **Changed** The active item has no pink pill by default. It has the filled `activeIcon` and heavier words. `indicator="pill"` and `"tint"` are grey.

### v0.53.0
- **Changed** Overflow "More" menu re-founded on the DS `Sheet` primitive — inherits focus trap, scroll lock, return-focus, `aria-modal`, and trigger↔panel ARIA wiring (was a hand-rolled `role="dialog"` with none of these). Composes `Badge` for notification counts and the Sheet's built-in close (≥ touch target).
- **Added** Per-item role gating: `roles?: string[]` and `canView?: (user) => boolean` on `BottomNavItem`. The previously-inert `user` prop now drives it.
- **Added** `activeIcon` per item — a filled/alternate icon shown while active (falls back to `icon`). Tightened the icon lozenge padding so icon-only items read less airy.
- **Added** `indicator` (default **`pill`** — Material-3; plus `underline`, `tint`, `none`) and `labelVisibility` ('always' | 'selected'). The active indicator animates (slides) between items via a shared-element `layoutId`.
- **Added** Label truncation + logical (RTL-safe) properties; overflow grid adapts to item count.
- **Fixed** Notification badge `zoom-in` animation now reduced-motion gated.

### v0.19.0
- **Changed** Background elevated from `bg-surface-1` to `bg-surface-2` for visual hierarchy above app background
- **Changed** "More" menu and interactive items bumped accordingly

### v0.18.0
- **Fixed** Removed incorrect `role="button"` and `tabIndex` from overlay

### v0.16.0
- **Added** `badge?: number` on `BottomNavItem` — notification count badge (red dot, 99+ cap)

### v0.1.1
- **Changed** Decoupled from Next.js via LinkProvider

### v0.1.0
- **Added** Initial release
