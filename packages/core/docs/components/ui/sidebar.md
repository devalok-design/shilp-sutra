# Sidebar

- Import: @devalok/shilp-sutra/ui/sidebar
- Server-safe: No
- Category: ui

An app sidebar that collapses, with menu groups, active states and tooltips for its collapsed form.

## Props
### Sidebar
    selectedMark: "icon" | "block" | "dot" | "tick" (how the current page is marked; default: the nearest `data-selected-mark` above it, else "icon". See [Choose how the current item is marked](../../recipes/customize-brand.md#choose-how-the-current-item-is-marked))
    selectedColor: "neutral" | "accent" (the colour of its words and icon; default: the nearest `data-selected-color` above it, else "neutral")

### SidebarMenuButton
    variant: "default" | "outline"
    size: "sm" | "md" | "lg"
    isActive: boolean (marks the current page and sets `aria-current`; pass a filled icon while it is true)
    tooltip: ReactNode | string (shown when sidebar is collapsed)
    asChild: boolean (render as Slot — common with next/link)

### SidebarInset
    as: "main" | "div" | "section" (default "main"; use "div" when your app renders its own <main> inside, so the page has one main landmark)

## Compound Components
    SidebarProvider (context provider — must wrap everything)
      Sidebar (root panel)
        SidebarHeader
        SidebarContent
          SidebarGroup
            SidebarGroupLabel
            SidebarGroupAction
            SidebarGroupContent
              SidebarMenu
                SidebarMenuItem
                  SidebarMenuButton (tooltip, isActive)
                  SidebarMenuAction
                  SidebarMenuBadge
                  SidebarMenuSub
                    SidebarMenuSubItem
                      SidebarMenuSubButton (isActive)
        SidebarFooter
        SidebarSeparator
        SidebarRail
      SidebarInset (main content area)
      SidebarTrigger (hamburger button)
      SidebarInput (search input in sidebar)
      SidebarMenuSkeleton (loading placeholder)

## Hook
    useSidebar() => { state, open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }

## Defaults
    SidebarMenuButton variant="default", size="md"

## Example
```jsx
<SidebarProvider>
  <Sidebar>
    <SidebarHeader>Logo</SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Navigation</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <IconHome /> Dashboard
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  {/* as="div" because the page brings its own <main>: one main landmark per page */}
  <SidebarInset as="div">
    <SidebarTrigger />
    <main>Page content</main>
  </SidebarInset>
</SidebarProvider>
```

## Composability
The whole Sidebar ecosystem is driven by `SidebarContext` — the Provider owns the expand/collapse state and every descendant reads from it.

**Who reads the context:**
- `Sidebar` — applies collapsed / expanded / off-canvas styles based on `state`
- `SidebarTrigger` — calls `toggleSidebar()` on click; sets `aria-expanded` (the mobile sheet on mobile, the panel on desktop), `aria-controls` (the sidebar panel's id, from `sidebarId` in context) and `aria-keyshortcuts="Control+B Meta+B"`. Name defaults to "Toggle Sidebar" — pass `aria-label` to change it, and `aria-keyshortcuts` to change the hint
- `SidebarMenuButton` — uses `state === 'collapsed'` to show its `tooltip` (hidden label appears only when sidebar is icon-width)
- `SidebarInset` — main content area adjusts its left offset based on sidebar width + state
- `SidebarRail` — invisible hit target on the outer edge for click-to-toggle
- Any user component that calls `useSidebar()` — full access to open/isMobile/toggle

**Desktop vs mobile:** Context tracks `isMobile` via the `use-mobile` hook and branches behavior: on desktop the sidebar collapses to an icon rail; on mobile it becomes an off-canvas drawer controlled by `openMobile`.

**Controlled or uncontrolled:** `SidebarProvider` accepts `open` + `onOpenChange` (controlled) or `defaultOpen` (uncontrolled). State is synced to a cookie for cross-route persistence.

**Next.js / router integration:** `SidebarMenuButton` with `asChild` wraps any link element (`next/link`, `react-router Link`, plain `<a>`) — it transfers its styling + isActive state to the child while preserving the link's navigation semantics.

## Gotchas
- SidebarProvider MUST wrap both Sidebar and SidebarInset
- Use SidebarMenuButton for nav items (supports tooltip in collapsed state)
- `tooltip` is only visible when sidebar is collapsed — providing one doesn't duplicate the visible label
- `SidebarTrigger` renders a sidebar glyph by default; pass children (e.g. `<Icon icon={IconMenu2} />`) to draw your own instead. Its icons follow an ancestor `IconProvider`'s stroke
- Cookie-based state persistence means the sidebar defaults to its prior state on page reload — use `defaultOpen` to override if needed

## Changes
### Unreleased
- **Changed** The current page has heavier words. Collapsed to icons, it shows the filled icon you pass, or a grey block behind an outline icon. It has no line at its edge and no fill. Other items in a `SidebarGroup` are a step quieter.
- **Added** `selectedMark`, to mark the current page with a grey block, a dot or a tick.
- **Added** `selectedColor`, to give its words and icon the accent colour of the theme.
- **Added** `aria-current` on the current item: "page" on a link, "true" on a plain button.

### v0.18.0
- **Fixed** `bg-interactive-subtle` changed to `bg-accent-2` (OKLCH migration)
- **Added** `SidebarProps` type export

### v0.1.0
- **Added** Initial release
