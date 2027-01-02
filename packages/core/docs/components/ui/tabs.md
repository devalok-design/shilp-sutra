# Tabs

- Import: @devalok/shilp-sutra/ui/tabs
- Server-safe: No
- Category: ui

Switches between panels of related content in the same place, with line and contained styles and a vertical layout.

## Props
### Tabs (root)
    defaultValue: string
    value: string
    onValueChange: (value: string) => void
    orientation: "horizontal" | "vertical"

### TabsList
    variant: "line" | "contained"
    size: "sm" | "md" | "lg"
    color: "accent" | "neutral" (horizontal lists)
    selectedMark: "icon" | "block" | "dot" | "tick" (how the selected tab of a vertical line list is marked; default: the nearest `data-selected-mark` above it, else "icon". See [Choose how the current item is marked](../../recipes/customize-brand.md#choose-how-the-current-item-is-marked))
    selectedColor: "neutral" | "accent" (the colour of its words and icon, only with orientation="vertical" and variant="line"; default: the nearest `data-selected-color` above it, else "neutral")

### TabsTrigger
    value: string (REQUIRED)
    variant: (inherits from TabsList)
    startIcon: IconInput — icon before the label, sized to match the list. Hidden from screen readers

### TabsContent
    value: string (REQUIRED)

## Compound Components
    Tabs (root)
      TabsList (variant)
        TabsTrigger (value)
      TabsContent (value)

## Defaults
    Tabs orientation="horizontal"
    TabsList variant="line", size="md", color="accent"

## Example
```jsx
<Tabs defaultValue="overview">
  <TabsList variant="contained">
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Overview content</TabsContent>
  <TabsContent value="activity">Activity content</TabsContent>
</Tabs>
```

## Accessibility
- Uses the `tablist`, `tab` and `tabpanel` roles, and each panel is named by its tab.
- Left and Right arrows move between tabs and open them. Home and End go to the first and last tab. Movement wraps around at the ends.
- With `orientation="vertical"` on `Tabs`, Up and Down arrows are used instead.
- Tab moves from the selected tab into its panel.
- Give `TabsList` an `aria-label` when a page has more than one set of tabs.

## Do and don't
- **Do** keep tab labels to one or two words.
- **Do** put the most used panel first, since it is the one people see.
- **Don't** use tabs for steps that must happen in order. Use Stepper.
- **Don't** hide something people need to compare in separate tabs. Show it on one page.

## Composability
- TabsList passes `variant`, `size` and `color` to every TabsTrigger inside it. A `variant` set on a trigger overrides the inherited one.
- `orientation="vertical"` goes on `Tabs`. It lays the list out as a column with a left border and switches the arrow keys to Up and Down.
- State props (`value`, `defaultValue`, `onValueChange`) and `orientation` live on Tabs. Styling props live on TabsList.
- Tabs content is rendered inline (not portalled) — container-scoped queries work fine in tests.

## Gotchas
- `variant`, `size` and `color` go on TabsList. `orientation` goes on Tabs, and does nothing on TabsList
- When there are more tabs than fit, the tab row scrolls sideways and the page does not. The selected tab is scrolled into view
- Put an icon in `startIcon`, not in the children. An svg among the children stacks above the label
- Pass the icon component, `startIcon={IconBell}`, or `<Icon icon={IconBell} />`. A plain `<IconBell />` keeps its own size, 24px, whatever the size of the list
- Normally omit `variant` on TabsTrigger — it inherits from TabsList via context. You CAN set it per-trigger to override.

## Changes
### Unreleased
- **Changed** A vertical line list has no line down its side. The selected tab has heavier words, and `selectedMark` can add a grey block, a dot or a tick.
- **Added** `selectedColor`, to give its words and icon the accent colour of the theme.

### v0.31.0
- **Added** `size` prop on TabsList: `sm | md | lg`. Scales height and trigger padding.
- **Added** `color` prop on TabsList: `accent | neutral`. Affects line variant indicator.

### v0.18.0
- **Fixed** Wrapped TabsList context provider value in `useMemo` for performance

### v0.14.0
- **Changed** TabsTrigger: Added `gap-ds-02` (4px) between icon and label for better spacing

### v0.1.0
- **Added** Initial release
