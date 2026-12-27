# Badge

- Import: @devalok/shilp-sutra/ui/badge
- Server-safe: No
- Category: ui

A small label for status, category or count. It can also be clicked, selected or dismissed.

## Props
    variant: "subtle" | "solid" | "outline" | "soft"
    color: "default" | "accent" | "error" | "success" | "warning" | "info" | "neutral" | "teal" | "amber" | "slate" | "indigo" | "cyan" | "orange" | "emerald" | "custom"
    size: "xs" | "sm" | "md" | "lg"
    startIcon: ReactElement | null
    endIcon: ReactElement | null
    dot: boolean (shows a leading status dot)
    dotPulse: boolean (pulses the leading dot)
    onClick: () => void (makes badge interactive as button)
    selected: boolean (toggle state — shows check icon when true; with onClick, sets aria-pressed)
    disabled: boolean
    onDismiss: () => void (shows dismiss X button)
    maxWidth: number (enables truncation with title tooltip)
    truncate: boolean (ellipsis overflow — pair with a width/maxWidth; adds title tooltip)
    circle: boolean (square aspect-ratio, centered content)
    asChild: boolean
    children: ReactNode

## Compound Components
    Badge.Indicator — status indicator sub-component
    Badge.Group — layout wrapper for badge collections

## Defaults
    variant="subtle", color="default", size="md"

## Example
```jsx
<Badge variant="solid" color="success">Active</Badge>
<Badge color="teal" onDismiss={() => removeFilter('teal')}>Teal team</Badge>
<Badge onClick={() => toggle()} selected={isSelected}>Filterable</Badge>
<Badge color="custom" style={{ '--badge-color': '#8b5cf6' }}>Custom</Badge>
```

## Accessibility
- A plain badge is text in a `<span>`. It has no role, and changes to it are not announced.
- With `onClick` it is a button, so Tab reaches it and Enter or Space presses it. Adding `selected` announces it as on or off.
- With `onDismiss` the X is its own Tab stop, announced as "Remove" plus the badge text. If the content isn't plain text it is announced as "Remove" only.
- The X is about 16px square, so leave space around it.
- `disabled` stops mouse clicks, but the X can still be reached and pressed from the keyboard. Leave out `onDismiss` while the badge is disabled.

## Do and don't
- **Do** say the status in words: "Failed", not a red badge with a number.
- **Do** move focus somewhere sensible after a badge is removed, such as the next badge.
- **Don't** use a clickable badge for the main action. Use Button.
- **Don't** use it for a count on top of an icon. Use Badge.Indicator.

## Composability
- **Badge.Group** (BadgeGroup) wraps a set of badges with overflow collapse (`max` + "+N" indicator) and gap control. Use it for filter chips, tag lists, user cluster avatars-equivalent.
- **Badge.Indicator** (BadgeIndicator) attaches a count / dot overlay to ANY child (icons, avatars, buttons). It's positioning-only — doesn't style the child.
- **Interactive modes:**
  - `onClick` alone → renders as `<button>` (standard interactive badge)
  - `onDismiss` alone → renders as `<span>` with an inner X button
  - Both → renders as a `<span>` holding two sibling buttons: the label button (gets `onClick`) and the X button (gets `onDismiss`). Two Tab stops, never one button inside another. `ref` points at the outer `<span>`
- **asChild:** Throws "React.Children.only expected to receive a single React element child" today. For a badge that is a link, put the Badge inside the Link (`<Link href="/tags/react"><Badge>React</Badge></Link>`).
- **Custom colors via CSS variables:** Set `color="custom"` + inline style `style={{ '--badge-color': '#...' }}`. For solid variant, also set `--badge-fg-color` for the foreground.
- **Icon slots auto-size via IconProvider** — same cascade as Button. Don't set explicit size on nested `<Icon>`.
- **Chip (deprecated)** was merged into Badge — use Badge with `onClick` and `selected` for the old Chip use case.

## Gotchas
- DO NOT use variant="destructive" — use variant="solid" color="error"
- Badge is now interactive when `onClick` is provided (renders as `<button>`)
- When both `onClick` and `onDismiss` are provided, the outer element is a plain `<span>` (not focusable, no `role`); focus the inner label button instead
- `selected` together with `onClick` adds `aria-pressed`, so screen readers announce the badge as a toggle that is on or off
- Chip is deprecated — use Badge with `onClick` for interactive tags
- `color="custom"` requires `--badge-color` CSS variable (and optionally `--badge-fg-color` for solid variant)

## Changes
### v0.31.0
- **Added** `truncate` prop — enables ellipsis truncation without requiring maxWidth

### v0.29.0
- **Changed** (BREAKING) v2 rewrite — Badge is now a full interactive component
- **Added** `soft` variant (tinted bg, no border — completes the 4-variant set: subtle/solid/outline/soft)
- **Added** `custom` color with CSS variable `--badge-color` (and `--badge-fg-color` for solid)
- **Added** Interactive mode: `onClick` makes Badge a clickable button, `selected` shows animated check icon
- **Added** `disabled` prop with reduced opacity and pointer-events-none
- **Added** `startIcon` / `endIcon` props (auto-sized per badge size)
- **Added** `maxWidth` prop for truncation with title tooltip
- **Added** `circle` prop for square aspect-ratio badges
- **Added** `asChild` prop for Slot composition
- **Added** `Badge.Indicator` and `Badge.Group` compound sub-components
- **Deprecated** Chip component — use Badge with `onClick` instead
- **Changed** Dot animation now uses Framer Motion spring entrance + continuous pulse

### v0.18.0
- **Changed** Pulse-ring animation migrated to Framer Motion
- **Fixed** Accent color variants — `text-accent-9` changed to `text-accent-11`, `border-accent-9` changed to `border-accent-7`
- **Changed** OKLCH color token migration

### v0.8.0
- **Fixed** `text-[10px]` changed to `text-ds-xs` for token consistency

### v0.4.2
- **Fixed** `Omit<HTMLAttributes, 'color'>` resolves TS2320 conflict with CVA color prop

### v0.3.1
- **Fixed** Dismiss button added 24px touch target

### v0.3.0
- **Changed** (BREAKING) Single `variant` axis split into `variant` (subtle/solid/outline) + `color` (default/info/success/error/...)
- **Fixed** Solid variant phantom token `text-on-interactive` changed to `text-on-color`

### v0.1.0
- **Added** Initial release
