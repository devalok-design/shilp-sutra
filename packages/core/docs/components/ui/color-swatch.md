# ColorSwatch

- Import: @devalok/shilp-sutra/ui/color-swatch
- Server-safe: No
- Category: ui

A small sample of any color, for showing values that are only known at runtime.

## Props
    color: string (any valid CSS color — hex, rgb, oklch, etc.)
    size: "sm" | "md" | "lg"
    shape: "circle" | "square" | "rounded"
    ring: boolean (shows subtle ring border — useful for light colors that blend into the background)
    copyable: boolean (makes the swatch a button that copies the color value)
    checkerboard: boolean (shows a checkerboard behind the color, for transparent colors)

## Defaults
    size="md", shape="circle", ring={false}, copyable={false}, checkerboard={false}

## Example
```jsx
<ColorSwatch color="#FF5733" />
<ColorSwatch color={org.brandColor} size="lg" ring />
<ColorSwatch color="oklch(0.7 0.15 200)" shape="rounded" />
```

## Accessibility
- A plain swatch is not announced. Write the colour's name or value next to it.
- With `copyable` it is a button announced as "Copy color #c53637". Enter or Space copies the value, and "Copied!" shows as a status message for 1.5 seconds.
- `sm` is 12px, `md` is 16px and `lg` is 24px. Use `lg` with `copyable` so it is easier to hit.

## Do and don't
- **Do** use `ring` for white and very light colours.
- **Do** use `checkerboard` for colours with transparency.
- **Don't** use it to pick a colour. Use ColorInput.
- **Don't** use it to show a status. Use Dot or StatusBadge.

## Composability
- **Decorative by default.** Accepts any valid CSS color string: hex, rgb, oklch, hsl, named. No context. It is a client component.
- **Usage patterns:** Inline color marker next to a label, preview dot in lists, color-indicator in a category chip, legend swatch for charts.
- **`ring={true}`** adds a subtle outline — essential for white/very-light colors that would otherwise disappear on surface-panel backgrounds.
- **Interactive color picking:** Use ColorInput (which opens a full picker). ColorSwatch only shows a color, or copies it with `copyable`.
- No IconProvider cascade, no FormField consumption — composes freely with anything.

## Gotchas
- Color is applied via inline `backgroundColor` style, not a token class — accepts any runtime CSS color string
- Renders `role="presentation"`, or a `<button>` when `copyable` is set
