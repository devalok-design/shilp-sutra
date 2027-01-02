# TopBar

- Import: @devalok/shilp-sutra/shell/top-bar
- Server-safe: No
- Category: shell

The app's header bar, with left, center and right zones, icon buttons and a user menu.

## Overview

Composition-based application top bar. Uses dot-notation subcomponents for flexible layout.

## Subcomponents

| Component | Purpose |
|-----------|---------|
| `TopBar` | Root — bg-surface-base, border-b. Not sticky by itself: add `className="sticky top-0"`. Auto-switches to grid when Center is present. |
| `TopBar.Left` | Left zone — sidebar trigger, title, breadcrumbs |
| `TopBar.Center` | Optional center zone — search bar, tabs. Triggers 3-column grid layout. |
| `TopBar.Right` | Right zone — action buttons, user menu. Gets ml-auto in flex mode. |
| `TopBar.Section` | Groups items with configurable gap |
| `TopBar.IconButton` | Circular icon button with tooltip (bg-surface-panel-hover, hover:bg-surface-panel-active) |
| `TopBar.Title` | Page title heading, hidden on mobile |
| `TopBar.Status` | A few words about the whole app that stay until it is over, such as "Offline." |
| `TopBar.UserMenu` | Avatar dropdown with color mode toggle, profile, logout |

## Props

### TopBar (root)
    children: ReactNode
    className?: string

### TopBar.Left / TopBar.Center / TopBar.Right
    children: ReactNode
    className?: string

### TopBar.Section
    gap?: "tight" | "default" | "loose" (default: "default")
    children: ReactNode
    className?: string

Gap values: tight = gap-ds-02, default = gap-ds-04, loose = gap-ds-06

### TopBar.IconButton
    icon: ReactNode
    tooltip: string
    ...ButtonHTMLAttributes

### TopBar.Title
    children: ReactNode
    className?: string

### TopBar.Status
    show?: boolean (default: true) — keep it mounted and switch this, so that the words are read out
    icon?: ReactNode | ComponentType
    title: string (REQUIRED) — the state with its full stop: "Offline."
    children?: ReactNode — what it means for the person
    short?: ReactNode — shorter words under 768px; without it, phones show children. Give it when the bar has more than two buttons
    className?: string

### TopBar.UserMenu
    user: TopBarUser — { name, email?, image? }
    onNavigate?: (path: string) => void
    onLogout?: () => void
    userMenuItems?: UserMenuItem[]
    className?: string

TopBarUser: { name: string, email?: string, image?: string | null }
UserMenuItem: { label: string, icon?: ReactNode, href?: string, onClick?: () => void, separator?: boolean, color?: string, badge?: string | boolean, disabled?: boolean }

UserMenuItem fields:
- href — navigates via onNavigate callback
- onClick — custom action (takes precedence over href)
- separator — renders a DropdownMenuSeparator before this item
- color — semantic text color (e.g. "error" for text-error)
- badge — string for count badge, true for dot indicator
- disabled — greys out the item

## Example

### Two-zone (standard)
```jsx
<TopBar>
  <TopBar.Left>
    <SidebarTrigger />
    <TopBar.Title>Dashboard</TopBar.Title>
  </TopBar.Left>
  <TopBar.Right>
    <TopBar.Section gap="tight">
      <TopBar.IconButton icon={<IconSearch />} tooltip="Search (Ctrl+K)" onClick={openSearch} />
      <NotificationCenter notifications={notifications} />
      <TopBar.IconButton icon={<IconSparkles />} tooltip="AI Chat" onClick={openAI} />
    </TopBar.Section>
    <TopBar.UserMenu
      user={{ name: 'John', email: 'john@example.com' }}
      onNavigate={(p) => router.push(p)}
      onLogout={handleLogout}
      userMenuItems={[
        { label: 'Changelog', icon: <IconNews />, href: '/changelog', badge: '3' },
      ]}
    />
  </TopBar.Right>
</TopBar>
```

### Three-zone (centered search bar)
```jsx
<TopBar>
  <TopBar.Left>
    <SidebarTrigger />
    <TopBar.Title>Dashboard</TopBar.Title>
  </TopBar.Left>
  <TopBar.Center>
    <SearchBarTrigger />
  </TopBar.Center>
  <TopBar.Right>
    <TopBar.Section gap="tight">
      <TopBar.IconButton icon={<IconBell />} tooltip="Notifications" onClick={fn} />
    </TopBar.Section>
    <TopBar.UserMenu user={user} onLogout={logout} />
  </TopBar.Right>
</TopBar>
```

### Offline
Put `TopBar.Status` last in `TopBar.Left`. When someone then tries to save, say it again beside the button and keep what they wrote.
```jsx
import { useOnline } from '@devalok/shilp-sutra/hooks/use-online'

const online = useOnline()

<TopBar.Left>
  <SidebarTrigger />
  <TopBar.Title>My tasks</TopBar.Title>
  <TopBar.Status show={!online} icon={IconCloudOff} title="Offline." short="Can’t save now">
    You can read, but not save yet
  </TopBar.Status>
</TopBar.Left>

<Button type="submit">Save</Button>
{triedToSave && !online && (
  <Alert color="warning" size="sm" title="Not saved. You are offline.">
    Your words stay here. Save again when you are back.
  </Alert>
)}
```
`useOnline()` returns `false` when the device has no network. `true` only means that there is a network, not that your server answers, so a failed save still needs its own message.

## Accessibility
- Renders a `<header>`. `TopBar.Title` is an `<h2>` that is hidden below the `md` breakpoint, for screen readers too.
- `TopBar.IconButton` takes its name from `tooltip`, which also shows on keyboard focus. The button is 36px.
- `TopBar.UserMenu` opens with Enter and focus moves to the first item. Arrow keys, Home, End and typing a letter move between items. Escape closes it and focus goes back to the avatar.
- `TopBar.Status` has the `status` role: a screen reader reads the words out when `show` turns on, without interrupting. Nothing is read out when it turns off.
- With no `image`, the avatar button's name is only the first letter of the user's name. With one, the picture's alt text is the full name.
- `badge: true` on a menu item is a red dot with no text, so a screen reader doesn't get it. Use a string such as "New".

## Do and don't
- **Do** write `tooltip` as the action or place: "Search", "Assistant".
- **Do** give the page its own `<h1>` in the content, since the title here is an `<h2>` and disappears on phones.
- **Do** use `TopBar.Status` for a state of the whole app that will pass. With `short` and up to three buttons and the avatar, the bar keeps its height at 360px. More words or buttons make it taller.
- **Don't** turn Save off while offline. Let people press it, then tell them why it did not save.
- **Don't** fill the bar with icon buttons. Keep the few that people use on every page, and move the rest to `userMenuItems`.
- **Don't** put page actions such as "Save" here. Use PageHeader.

## Composability
- **Composition-based, NOT data-driven.** Use dot-notation subcomponents (`TopBar.Left`, `TopBar.Center`, `TopBar.Right`, `TopBar.Section`, `TopBar.IconButton`, `TopBar.Title`, `TopBar.UserMenu`) to assemble. No "props config" — explicit JSX.
- **Two-zone vs three-zone layout** — adding `TopBar.Center` flips the root from `flex` to CSS grid (`1fr auto 1fr`) for true centering. Standard apps are two-zone (Left + Right); dashboards with prominent search are three-zone.
- **Required provider:** `SidebarProvider` — for SidebarTrigger inside `TopBar.Left` to work. TopBar.UserMenu doesn't use LinkProvider: Profile and items with `href` call `onNavigate`.
- **NotificationCenter lives inside TopBar.Right** — it's a complete bell+popover component. Drop it in a TopBar.Section next to other icon buttons.
- **UserMenu is composable:** `userMenuItems` inserts custom items between the built-in Profile and the color-mode toggle. Each item can navigate (href), run an action (onClick), or show a separator/badge/color decoration.
- **Responsive hiding:** Actions that shouldn't appear on mobile use `className="hidden md:flex"` on the IconButton — the component doesn't enforce mobile hiding; that's layout responsibility.
- **Pairs with Sidebar** — desktop app shell is typically `<TopBar>` + `<Sidebar>` + main content region.

## Gotchas
- Without `TopBar.Center`, layout is flex (two-zone). With it, layout switches to CSS grid `1fr auto 1fr` for true centering.
- `TopBar.IconButton` renders any number of action buttons — no artificial limit. Use responsive hiding (`className="hidden md:flex"`) for mobile.
- `TopBar.UserMenu` includes Profile link, color mode toggle, and logout automatically. `userMenuItems` are inserted between Profile and the toggle.
- Requires SidebarProvider wrapper for SidebarTrigger to work.

- With `TopBar.Center`, `TopBar.Status` shows only its icon and title. A screen reader still gets all the words. On a phone, keep such a bar to two buttons on the right: with a third one the search field has almost no room.

## Changes
### Unreleased
- **Added** `TopBar.Status`, a few words that stay in the bar until it is over
- **Added** the `useOnline` hook

### v0.19.0
- **BREAKING** Rewritten as composition API. Old props-based API removed (`pageTitle`, `onSearchClick`, `onAiChatClick`, `notificationSlot`, `mobileLogo` props).
- **Added** `TopBar.Left`, `TopBar.Center`, `TopBar.Right` zone components
- **Added** `TopBar.Section` with `gap` prop (`tight` | `default` | `loose`)
- **Added** `TopBar.IconButton` — reusable circular icon button with tooltip
- **Added** `TopBar.Title` — responsive page title (hidden on mobile)
- **Added** `TopBar.UserMenu` — extracted user dropdown as standalone subcomponent
- **Added** Auto grid/flex layout detection based on Center zone presence
- **Changed** Background elevated from `bg-surface-1` to `bg-surface-2`

### v0.27.2
- **Fixed** UserMenu email truncation — long emails now truncate instead of overflowing the dropdown

### v0.7.0
- **Added** `userMenuItems` prop for custom dropdown items

### v0.1.1
- **Changed** Decoupled from Next.js via LinkProvider
- **Fixed** Added `aria-label` to search/AI buttons
- **Fixed** Added `type="button"` to search/AI/avatar buttons to prevent form submission

### v0.1.0
- **Added** Initial release
