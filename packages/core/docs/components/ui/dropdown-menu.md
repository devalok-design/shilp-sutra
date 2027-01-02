# DropdownMenu

- Import: @devalok/shilp-sutra/ui/dropdown-menu
- Server-safe: No
- Category: ui

A menu of actions that opens from a button, with groups, submenus, checkboxes, radio items and shortcut hints.

## Props
### DropdownMenu (root)
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void
    modal: boolean (default: true)

### DropdownMenuTrigger
    disabled: boolean (default: false)
    asChild: boolean (default: false)

### DropdownMenuContent
    side: "top" | "right" | "bottom" | "left" (default: "bottom")
    align: "start" | "center" | "end" (default: "center")
    sideOffset: number (default: 4)
    alignOffset: number (default: 0)
    collisionPadding: number | { top, right, bottom, left } (default: 0)
    loop: boolean (default: false)

### DropdownMenuItem
    onSelect: (event: Event) => void
    disabled: boolean (default: false)
    inset: boolean (lines the text up with items that have an icon)
    textValue: string (what typing to find the item matches, when its text is not enough)
    asChild: boolean (default: false)

### DropdownMenuCheckboxItem
    checked: boolean | "indeterminate" (default: false)
    onCheckedChange: (checked: boolean) => void
    onSelect: (event: Event) => void
    disabled: boolean (default: false)

### DropdownMenuRadioGroup
    value: string
    onValueChange: (value: string) => void

### DropdownMenuRadioItem
    value: string (REQUIRED)
    disabled: boolean (default: false)

### DropdownMenuLabel
    inset: boolean

### DropdownMenuSub
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void

### DropdownMenuSubTrigger
    disabled: boolean (default: false)
    inset: boolean

Call `event.preventDefault()` in `onSelect` to keep the menu open after a choice.

## Compound Components
    DropdownMenu (root)
      DropdownMenuTrigger
      DropdownMenuContent
        DropdownMenuLabel
        DropdownMenuSeparator
        DropdownMenuItem (+ DropdownMenuShortcut for keyboard hints)
        DropdownMenuCheckboxItem
        DropdownMenuRadioGroup > DropdownMenuRadioItem
        DropdownMenuGroup
        DropdownMenuSub > DropdownMenuSubTrigger, DropdownMenuSubContent

## Defaults
    modal=true

## Example
```jsx
<DropdownMenu>
  <DropdownMenuTrigger asChild><Button variant="ghost">Menu</Button></DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Logout</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

## Accessibility
- The trigger is announced as opening a menu. Items have the `menuitem` role, and checkbox and radio items are announced with their state.
- Enter, Space or Down arrow opens the menu and moves focus to the first item.
- Up and Down arrows move between items and stop at the ends. Home and End go to the first and last item. Typing a letter jumps to a matching item.
- Escape closes the menu and returns focus to the trigger. Tab does nothing while the menu is open.
- An icon-only trigger needs an `aria-label`.

## Do and don't
- **Do** use it for actions on one thing, such as a row or a file.
- **Do** put destructive items last, after a separator.
- **Don't** use it to pick a form value. Use Select or Combobox.
- **Don't** hide the main action in a menu. Give it a button.

## Composability
- Radix DropdownMenu underneath — same prop surface (`open`, `onOpenChange`, `defaultOpen`, `modal`).
- **Item variants** stack cleanly: `DropdownMenuCheckboxItem` for multi-select toggles, `DropdownMenuRadioGroup` + `DropdownMenuRadioItem` for single-select, `DropdownMenuSub` + `DropdownMenuSubTrigger/SubContent` for nested submenus. Each has its own keyboard model pre-wired.
- **Keyboard:** Arrow keys navigate items, Enter/Space activates, Esc closes, typeahead jumps to first letter. All handled by Radix — don't re-implement.
- **Trigger:** `<DropdownMenuTrigger asChild>` around any button. IconButton is the common pairing.
- **Shortcut hints:** `<DropdownMenuShortcut>` inside an item renders a right-aligned `⌘K`-style kbd. Visual only — does NOT bind the shortcut globally.
- **Closing from a handler:** Item onSelect auto-closes the menu by default. Pass `event.preventDefault()` inside the handler to keep it open (e.g. for checkbox items that shouldn't close on toggle).

## Gotchas
- Use `asChild` on DropdownMenuTrigger to render your own button element
- DropdownMenuShortcut is decorative — bind keyboard shortcuts separately (e.g. with `useHotkeys`)
- Sub-menus need BOTH DropdownMenuSubTrigger (visible item) and DropdownMenuSubContent (the submenu panel) — missing either silently breaks the hover-open behavior

## Changes
### v0.22.0
- **Added** Hover state on `DropdownMenuItem` — was completely missing. Items now show `bg-surface-3` on hover with `ease-productive-standard` transition.

### v0.18.0
- **Added** `DropdownMenuContentProps`, `DropdownMenuItemProps` type exports

### v0.14.0
- **Changed** z-index promoted from `z-dropdown` (1000) to `z-popover` (1400) — fixes dropdown rendering behind Sheet/Dialog overlays

### v0.1.0
- **Added** Initial release
