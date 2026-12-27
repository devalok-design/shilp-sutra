# Menubar

- Import: @devalok/shilp-sutra/ui/menubar
- Server-safe: No
- Category: ui

A desktop-style row of menus, like File, Edit and View. For a single menu, use DropdownMenu.

## Props
### Menubar (root)
    value: string (the open menu, controlled)
    defaultValue: string
    onValueChange: (value: string) => void
    loop: boolean (default: true)

### MenubarMenu
    value: string (needed only when you control the root)

### MenubarTrigger
    disabled: boolean (default: false)

### MenubarContent
    side: "top" | "right" | "bottom" | "left" (default: "bottom")
    align: "start" | "center" | "end" (default: "start")
    sideOffset: number (default: 8)
    alignOffset: number (default: -4)
    collisionPadding: number | { top, right, bottom, left } (default: 0)
    loop: boolean (default: false)

### MenubarItem
    onSelect: (event: Event) => void
    disabled: boolean (default: false)
    inset: boolean (lines the text up with items that have an icon)
    textValue: string (what typing to find the item matches, when its text is not enough)
    asChild: boolean (default: false)

### MenubarCheckboxItem
    checked: boolean | "indeterminate" (default: false)
    onCheckedChange: (checked: boolean) => void
    onSelect: (event: Event) => void
    disabled: boolean (default: false)

### MenubarRadioGroup
    value: string
    onValueChange: (value: string) => void

### MenubarRadioItem
    value: string (REQUIRED)
    disabled: boolean (default: false)

### MenubarLabel
    inset: boolean

### MenubarSub
    open: boolean (controlled)
    defaultOpen: boolean (default: false)
    onOpenChange: (open: boolean) => void

### MenubarSubTrigger
    disabled: boolean (default: false)
    inset: boolean

Call `event.preventDefault()` in `onSelect` to keep the menu open after a choice.

## Compound Components
    Menubar (root)
      MenubarMenu
        MenubarTrigger
        MenubarContent
          MenubarItem (+ MenubarShortcut)
          MenubarCheckboxItem
          MenubarRadioGroup > MenubarRadioItem
          MenubarLabel
          MenubarSeparator
          MenubarSub > MenubarSubTrigger, MenubarSubContent

## Example
```jsx
<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New<MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
      <MenubarSeparator />
      <MenubarItem>Exit</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

## Accessibility
- Uses the `menubar`, `menu` and `menuitem` roles.
- Tab moves to the bar, and Tab again leaves it. Left and Right arrows move between the menu names, and Home and End go to the first and last.
- Enter, Space or Down arrow opens a menu and moves to its first item. Up and Down arrows move through the items. Escape closes the menu and returns focus to its name.
- With a menu open, Left and Right arrows open the menu before or after it, and wrap at the ends. Press Down arrow to reach its first item.
- `MenubarShortcut` only shows the keys. Your app has to listen for them.

## Do and don't
- **Do** use it in tools with many commands, such as an editor.
- **Do** keep the usual names and order: File, Edit, View, Help.
- **Don't** use it for links between pages. Use NavigationMenu.
- **Don't** use it for a single menu. Use DropdownMenu.

## Composability
- Radix Menubar — shares the item-variant vocabulary with DropdownMenu and ContextMenu (checkbox items, radio groups, sub-menus, labels, separators, shortcuts).
- **Key difference from DropdownMenu:** Menubar is the row of menus at the top of an app (File / Edit / View / Help). MenubarMenu children sit side by side at the root, and opening one closes the others.
- **Typical use:** Desktop app-like UIs where the menu is always visible at the top (code editors, design tools). For a single collapsed trigger, use DropdownMenu instead.
- **Controlled open:** Pass `value` + `onValueChange` to Menubar root to control which MenubarMenu is open (value = menu's `value` prop or falsy for none).
- **Portal + z-index:** z-popover (1400).

## Gotchas
- Follows the standard Radix Menubar compound pattern
- Don't use Menubar for a single dropdown — use DropdownMenu instead
- MenubarShortcut is decorative (same as DropdownMenuShortcut) — bind shortcuts separately

## Changes
### v0.18.0
- **Added** `MenubarContentProps`, `MenubarItemProps` type exports

### v0.14.0
- **Changed** z-index promoted from `z-dropdown` (1000) to `z-popover` (1400) — fixes content rendering behind Sheet/Dialog overlays

### v0.1.0
- **Added** Initial release
