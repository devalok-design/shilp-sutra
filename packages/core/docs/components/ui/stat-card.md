# StatCard

- Import: @devalok/shilp-sutra/ui/stat-card
- Server-safe: No
- Category: ui

A dashboard tile for one metric: its label, value, change since last period and optional icon or progress.

## Props
    label: string (heading text)
    title: string (alias for label)
    value: string | number (REQUIRED)
    prefix: string (before value, e.g. "$")
    suffix: string (after value, e.g. "users")
    delta: { value: string, direction: "up" | "down" | "neutral" }
    deltaPlacement: "block" | "inline" (block = below value [default]; inline = on the value's baseline)
    icon: ReactNode | ComponentType<{ className?: string }>
    loading: boolean (renders skeleton)
    comparisonLabel: string (shown after delta, e.g. "vs last month")
    secondaryLabel: string (below main value, e.g. "of $50,000 target")
    progress: number (0-100, renders thin progress bar below value)
    variant: "default" | "elevated" | "outline" | "flat" (default = tonal border-card hairline, no shadow; elevated = shadow, no border; outline = strong border, no shadow; flat = filled, no edge) — delegated to Card
    size: "sm" | "md" (default) | "lg" — delegated to Card's size axis; sm tightens padding to 16px and steps the value down to text-ds-2xl (use for dense KPI rows / narrow stat grids)
    accentStyle: "none" | "icon" | "tint" (none [default]; icon = accent chip around icon; tint = accent surface wash + accent value)
    iconFill: "soft" | "solid" (chip style when accentStyle="icon"; default soft)
    flash: "up" | "down" | "goal" | "record" | "alert" | "live" | { tone, icon } (opt-in entrance flash; requires icon)
    flashSpeed: "fast" | "normal" | "slow" (default normal)
    sparkline: number[] (renders mini SVG line chart)
    onClick: () => void (makes card clickable with hover state)
    href: string (makes card a link via LinkContext)
    footer: ReactNode (below card body, e.g. "View details →")

## Defaults
    size="md"; all other props optional except value

## Example
```jsx
<StatCard
  label="Revenue"
  value="48,200"
  prefix="$"
  delta={{ value: "+12%", direction: "up" }}
  comparisonLabel="vs last month"
  icon={<IconCurrencyDollar />}
  accentStyle="icon"
  flash="up"
/>

<StatCard
  label="Storage"
  value="4.2 GB"
  secondaryLabel="of 10 GB"
  progress={42}
  sparkline={[10, 25, 18, 30, 42]}
  footer={<a href="/storage">Manage storage →</a>}
/>
```

## Accessibility
- A plain card is read as text: label, value, then change. The icon, the arrow and the sparkline are hidden from screen readers.
- With `onClick` or `href`, the card is a button or link named "View" plus the label, and the value is left out of that name. Pass `aria-label` with both: "Active users, 8,420, down 3%".
- A clickable card is one Tab stop. Enter opens it. Space also works with `onClick`, but not with `href`.
- The progress bar is named by the label plus "progress".

## Do and don't
- **Do** put a sign or a word in `delta.value`, such as "+12%", so the change doesn't depend on the arrow and its colour.
- **Do** say what the change is measured against in `comparisonLabel`: "vs last month".
- **Don't** put a link or button in `footer` when the whole card is clickable. Choose one of the two.
- **Don't** use `direction: "up"` for a rise that is bad news, such as costs. It shows in green. Use "neutral" and keep the sign in the value.

## Composability
- **High-density metric card** — optimized for dashboards. Everything optional except `value`. Mix and match features (delta, sparkline, progress, secondary label, footer) per metric's needs.
- **Composes:** card (specializes) — StatCard builds ON Card's surface (border/padding/shadow model) rather than re-rolling it; the pattern to copy for any new metric/widget card.
- **Composes:** stat-flash (contains) — the `flash` prop mounts the standalone StatFlash primitive inside the card.
- **Context:** LinkContext — resolves framework-specific Link components (Next.js, react-router); set `href` in a LinkProvider-wrapped tree for client-side navigation without custom asChild wiring.
- **Interactive modes:** `onClick` makes the entire card a button; `href` makes it a link. Mutually exclusive — href wins if both are set.
- **Accent (composable, opt-in):** `accentStyle="icon"` wraps `icon` in an accent chip (`iconFill="soft" | "solid"`); `accentStyle="tint"` applies a subtle accent surface wash + accent value. `variant` picks edge-vs-elevation. No colored rail — the DS never stacks a border + drop shadow (make-kit rule #6). Trend health reads from `delta.direction` (up=green, down=red).
- **Flash motion (opt-in):** `flash` mounts a toned state glyph (`up`/`down`/`goal`/`record`/`alert`/`live`, or `{ tone, icon }`) that settles to `icon`; `flashSpeed` tunes timing. Reuses the standalone `StatFlash` primitive. Honors `prefers-reduced-motion`.
- **Sparkline:** Pure SVG, lightweight — no chart library. For rich charts use Chart components. Minimum 2 data points.
- **Icon auto-sizing:** Accepts `ComponentType<{ className }>` OR `ReactNode`. The component prop (e.g. `icon={IconBolt}`) is preferred — icon is rendered at a consistent size.
- **Loading state:** `loading={true}` renders the full card skeleton — use during initial data fetch.

## Gotchas
- delta.direction "up" = green, "down" = red, "neutral" = grey
- `label` and `title` are aliases — use either, not both
- `onClick` and `href` are mutually exclusive — href takes precedence
- `sparkline` needs at least 2 data points to render

## Changes
### v0.45.0
- **Added** `size` prop (`sm | md | lg`, delegated to Card) — `sm` tightens padding and steps the value to `text-ds-2xl` for dense KPI grids.
- **Changed** Internal rhythm is now flex gap (no margin stacking); `footer` renders behind a full-width rule (divider + CardFooter as direct Card children) instead of an inset `border-t`.
- **Added** `aria-busy="true"` on the loading skeleton card.

### v0.44.0
- **BREAKING** Renamed `surface` → `variant`, widened to a 4-way scale (`default` | `elevated` | `outline` | `flat`). StatCard now composes `<Card>`, so surface, gap-model padding, and elevation all live in one place. Migration: `surface="raised"` → `variant="default"`, `surface="flat"` → `variant="outline"`.
- **Added** `deltaPlacement` (`"block"` [default] | `"inline"`) — inline rides the value's baseline for compact dashboards.

### v0.43.0
- **BREAKING** Removed `accent` (colored left-rail). Use `accentStyle` (`"icon"` | `"tint"`) or rely on `delta` for trend colour.
- **Added** `surface`, `accentStyle`, `iconFill`, `flash`, `flashSpeed`. New standalone `StatFlash` primitive. Base no longer stacks border + shadow.

### v0.2.0
- **Added** `icon` prop now accepts `React.ComponentType` (e.g., `icon={IconBolt}`) in addition to `ReactNode`

### v0.1.0
- **Added** Initial release
