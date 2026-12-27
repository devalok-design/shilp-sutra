# IconGroup

- Import: @devalok/shilp-sutra/ui (barrel export)
- Server-safe: No
- Category: ui

Lays out a set of icons with one shared size, stroke and gap, and can act as a labeled toolbar.

## Props
    size: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" — propagated to children via IconContext
    stroke: "light" | "regular" | "bold" — propagated to children via IconContext
    gap: "tight" | "default" | "loose" — flex gap between icons
    label: string — accessible label (used as aria-label when role="toolbar")
    role: "toolbar" — optional, set for toolbar patterns
    className: string
    children: ReactNode (REQUIRED)

## Defaults
    gap: "default"
    role: undefined (no ARIA role)

## Example
```jsx
<IconGroup size="sm" gap="tight">
  <Icon icon={IconBold} label="Bold" />
  <Icon icon={IconItalic} label="Italic" />
  <Icon icon={IconUnderline} label="Underline" />
</IconGroup>
```

## Accessibility
- The group has no role, and each icon is announced by its own `label`.
- `label` on the group does nothing unless `role="toolbar"` is set. That role adds a name only. It doesn't add arrow keys or make the icons focusable.

## Do and don't
- **Do** use it for a row of icons that are only looked at.
- **Do** give each icon a `label` when there is no text beside it.
- **Don't** use it for icons people press. Use ButtonGroup with IconButton.
- **Don't** use it for on and off formatting choices. Use ToggleGroup.

## Composability
- **IconProvider wrapper + layout** — IconGroup is IconProvider plus a flex container. All child `<Icon>` elements auto-size via the provider. Don't pass size to nested Icons.
- **IconGroup vs ButtonGroup-of-IconButtons:**
  - IconGroup = static icon displays (legend rows, feature lists, decorative clusters). Not interactive.
  - ButtonGroup of IconButtons = interactive toolbar where each icon is a button.
  - If you want a formatting toolbar (interactive), use ButtonGroup or ToggleGroup, not IconGroup.
- **Toolbar mode:** Set `role="toolbar"` + provide `label` to give the group a semantic role. Only then does `label` become `aria-label` on the container.
- **Gap semantics:** tight=2px, default=4px, loose=8px — smaller values than ButtonGroup or Stack because icons are visually dense.

## Gotchas
- Wraps children in an IconProvider — all child Icons inherit size/stroke from the group
- `label` is only applied as `aria-label` when `role="toolbar"` is set
- Gap values: tight=2px, default=4px, loose=8px

## Changes
### v0.29.0
- **Added** Initial release — icon grouping with shared context, toolbar ARIA support
