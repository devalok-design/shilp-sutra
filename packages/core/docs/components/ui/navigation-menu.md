# NavigationMenu

- Import: @devalok/shilp-sutra/ui/navigation-menu
- Server-safe: No
- Category: ui

Top-level site navigation with links and panels that open to show more. For app sidebars, use Sidebar.

## Props
### NavigationMenu (root)
    value: string (the open item, controlled)
    defaultValue: string
    onValueChange: (value: string) => void
    delayDuration: number (default: 200)
    skipDelayDuration: number (default: 300)
    orientation: "horizontal" | "vertical" (default: "horizontal")

### NavigationMenuItem
    value: string (needed only when you control the root)

### NavigationMenuTrigger
    disabled: boolean (default: false)

### NavigationMenuLink
    href: string
    active: boolean (default: false)
    onSelect: (event: Event) => void
    asChild: boolean (default: false)

Delays are in milliseconds. `active` marks the current page with `aria-current="page"`.

## Compound Components
    NavigationMenu (root)
      NavigationMenuList
        NavigationMenuItem
          NavigationMenuTrigger (for items with content panels)
          NavigationMenuContent (dropdown panel)
          NavigationMenuLink (for direct links)
      NavigationMenuIndicator
      NavigationMenuViewport

## Example
```jsx
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Products</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul>...</ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/about">About</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

## Accessibility
- Renders a `<nav>` with a list inside. Pass `aria-label` when a page has more than one.
- Tab moves through the items. Left and Right arrows move between them too.
- Enter or Space opens a panel, and the trigger is announced as expanded or collapsed. Tab then moves into the panel's links.
- Escape closes the panel and returns focus to its trigger.

## Do and don't
- **Do** use it for the main sections of a site.
- **Do** use a plain NavigationMenuLink for a section with only one page.
- **Don't** use it for actions such as Save or Delete. Use DropdownMenu.
- **Don't** use it on a phone. Use Sheet or BottomNavbar.

## Composability
- **Radix NavigationMenu** underneath. Its keyboard handling is built in (see Accessibility).
- **NavigationMenuLink vs NavigationMenuTrigger:** Use Link for simple nav items (no dropdown); use Trigger + Content for items with a panel of sub-links.
- **NavigationMenuViewport** is the animated container that holds the active Content panel — it auto-positions below the triggers. NavigationMenuIndicator is the small arrow/caret pointing from trigger to viewport.
- **Purpose:** Top-level site navigation (Products, Solutions, Resources) with rich dropdowns containing links grouped by category. Don't use for context menus (use DropdownMenu) or action toolbars (use ButtonGroup).
- **Router integration:** Use `<NavigationMenuLink asChild><NextLink href="/...">...</NextLink></NavigationMenuLink>` for framework-specific Link components.
- **No portal:** content panels render inside the `<nav>`, below the triggers. A parent with `overflow: hidden` will clip them.

## Gotchas
- Uses Framer Motion for enter/exit animations (v0.18.0)
- NavigationMenu is NOT for sidebar nav — use Sidebar; NOT for mobile nav — use Sheet or BottomNavbar

## Changes
### v0.18.0
- **Changed** Migrated to Framer Motion for enter/exit animations
- **Added** `NavigationMenuProps`, `NavigationMenuContentProps` type exports

### v0.1.1
- **Fixed** Token compliance — icon sizes replaced with `h-ico-sm w-ico-sm`

### v0.1.0
- **Added** Initial release
