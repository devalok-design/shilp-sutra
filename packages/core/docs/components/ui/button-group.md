# ButtonGroup

- Import: @devalok/shilp-sutra/ui/button-group
- Server-safe: No
- Category: ui

Joins related buttons into one horizontal or vertical control and shares size, color and variant between them.

## Props
    variant: ButtonProps['variant'] (propagated to children via context)
    color: ButtonProps['color'] (propagated to children)
    size: ButtonProps['size'] (propagated to children)
    weight: ButtonProps['weight'] (propagated to children)
    shape: ButtonProps['shape'] (propagated to children)
    disabled: boolean (propagates to all children)
    orientation: "horizontal" | "vertical"
    attached: boolean (true = buttons visually merge with shared borders; false = spaced apart via gap)
    fullWidth: boolean (group stretches to parent width; children stretch equally)

## Defaults
    orientation="horizontal", attached=true

## Example
```jsx
<ButtonGroup variant="outline" size="sm">
  <Button>Bold</Button>
  <Button>Italic</Button>
  <Button>Underline</Button>
</ButtonGroup>

{/* Spaced, not attached */}
<ButtonGroup attached={false} variant="soft">
  <Button>Save</Button>
  <Button>Cancel</Button>
</ButtonGroup>
```

## Accessibility
- It has the `group` role but no name. Pass `aria-label`, such as "Text formatting".
- Each button is its own Tab stop. Arrow keys don't move between them.
- It doesn't track which button is on. To show a choice, use ToggleGroup or SegmentedControl, which announce it.
- A button with only an icon needs its own `aria-label`.

## Do and don't
- **Do** group actions that belong together, such as Copy, Cut and Paste.
- **Do** keep it to two to four buttons with short labels.
- **Don't** use it to switch views or pick one option. Use SegmentedControl.
- **Don't** put a form's Save and Cancel in an attached group. Set `attached={false}`.

## Composability
- Every Button child reads variant/color/size/weight/shape/disabled from ButtonGroup context. Explicit props on individual children override context.
- **Position-aware border radius:** Child Buttons read their position in the group (first / middle / last) and apply appropriate corner radii inline. Works for both horizontal and vertical orientations.
- **Focus z-index isolation:** The focused button rises above its siblings so the focus ring isn't clipped by adjacent borders.
- **Tonal dividers:** For solid/soft/ghost variants without visible borders, ButtonGroup injects subtle divider elements between children.
- **SplitButton does not inherit from the group:** set its `variant`, `color` and `size` yourself to match.

## Gotchas
- Children can override variant/size individually — context is a default, not a lock
- `attached={false}` disables the position-aware border radius (children use their default corners)

## Changes
### v0.33.0
- **Rebuilt** with compound component pattern — Button reads position from ButtonGroup context and applies border-radius inline
- **Added** `disabled` prop (propagates to all children via context)
- **Added** `attached` prop (default true; false = spaced with gap)
- **Added** `fullWidth` prop (stretch to fill container)
- **Added** Tonal divider elements between buttons for solid/soft/ghost variants
- **Added** Focus z-index isolation (focused button rises above siblings)
- **Fixed** Border-radius not working with custom `rounded-ds-*` design tokens

### v0.4.2
- **Fixed** `Omit<HTMLAttributes, 'color'>` resolves TS2320 conflict with CVA color prop

### v0.1.0
- **Added** Initial release
