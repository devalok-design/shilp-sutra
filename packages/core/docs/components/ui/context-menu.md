# ContextMenu

- Import: @devalok/shilp-sutra/ui/context-menu
- Server-safe: No
- Category: ui

A menu that opens on right-click, or on long-press for touch screens.

## Props
### ContextMenu (root)
    onOpenChange: (open: boolean) => void
    modal: boolean (default: true)

### ContextMenuTrigger
    disabled: boolean (default: false)
    asChild: boolean (default: false)

### ContextMenuContent
    alignOffset: number (default: 0)
    collisionPadding: number | { top, right, bottom, left } (default: 0)
    loop: boolean (default: false)

### ContextMenuItem
    onSelect: (event: Event) => void
    disabled: boolean (default: false)
    inset: boolean (lines the text up with items that have an icon)
    textValue: string (what typing to find the item matches, when its text is not enough)
    asChild: boolean (default: false)

### ContextMenuCheckboxItem
    checked: boolean | "indeterminate" (default: false)
    onCheckedChange: (checked: boolean) => void
    onSelect: (event: Event) => void
    disabled: boolean (default: false)

### ContextMenuRadioGroup
    value: string
    onValueChange: (value: string) => void

### ContextMenuRadioItem
    value: string (REQUIRED)
    disabled: boolean (default: false)

### ContextMenuLabel
    inset: boolean

### ContextMenuSub
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void

### ContextMenuSubTrigger
    disabled: boolean (default: false)
    inset: boolean

The menu opens at the pointer, so the root has no `open` prop and the content has no `side` or `align`. Call `event.preventDefault()` in `onSelect` to keep the menu open after a choice.

## Compound Components
    ContextMenu (root)
      ContextMenuTrigger (right-click target)
      ContextMenuContent
        ContextMenuItem (+ ContextMenuShortcut for keyboard hints)
        ContextMenuCheckboxItem
        ContextMenuRadioGroup > ContextMenuRadioItem
        ContextMenuLabel
        ContextMenuSeparator
        ContextMenuSub > ContextMenuSubTrigger, ContextMenuSubContent

## Defaults
    modal=true

## Example
```jsx
<ContextMenu>
  <ContextMenuTrigger>Right-click me</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Edit</ContextMenuItem>
    <ContextMenuItem>Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## Accessibility
- The menu has the `menu` role and its items the `menuitem` role.
- Up and Down arrows move through the items. Home and End go to the first and last. Escape closes the menu.
- The trigger area can't be focused, so people who use a keyboard can't open the menu from it. Offer the same actions somewhere they can reach, such as a DropdownMenu.
- On touch screens a long press opens it.

## Do and don't
- **Do** use it as a shortcut to actions that are also on the page.
- **Do** keep it to the actions for the item that was clicked.
- **Don't** hide an action here and nowhere else. Nothing on screen shows the menu is there.
- **Don't** put it on text people may want to copy. It replaces the browser's own menu.

## Composability
- Radix ContextMenu — same item-variant surface as DropdownMenu (checkbox, radio group, sub-menus, label, separator) with the same keyboard model. Swap `Dropdown` → `Context` in imports and everything behaves the same.
- **Trigger is not a button** — ContextMenuTrigger is a wrapper element (defaults to `<div>`) that listens for `contextmenu` events on itself and children. Use `asChild` to pass styling to your own element.
- **Touch support:** Radix maps long-press to right-click. On mobile, hold-to-open just works without extra code.
- **No visible trigger affordance** — unlike DropdownMenu/Popover, the user has to *know* the element is right-clickable. Pair with a visible hint (keyboard shortcut label, menu icon elsewhere) for discoverability.
- **Portal + z-index:** z-popover (1400).

## Gotchas
- Triggered by right-click (or long-press on touch devices)
- ContextMenuTrigger doesn't auto-indicate it's interactive — add visual affordance elsewhere on the page

## Changes
### v0.18.0
- **Added** `ContextMenuContentProps`, `ContextMenuItemProps` type exports

### v0.14.0
- **Changed** z-index promoted from `z-dropdown` (1000) to `z-popover` (1400) — fixes dropdown rendering behind Sheet/Dialog overlays

### v0.1.0
- **Added** Initial release
