<!-- Source: packages/core/docs/recipes/customize-brand.md — do not edit directly. Regenerate with `node scripts/build-skill.mjs`. -->

# Customize: Brand & Tokens

Override colors, radius, fonts, and spacing without forking the package. All customization happens through CSS custom properties — no JS configuration.

## The fast path: use the Themer

Before hand-writing variables, try **[shilp-sutra.devalok.in/themer](https://shilp-sutra.devalok.in/themer)**. It is one funnel with four entry doors:

- **Pick an archetype** — Linear, Stripe, Apple, Material, Notion, Vercel, or Devalok. Click → result page.
- **Use my brand color** — paste a hex or dial OKLCH. Auto-generates the 12-step ramp and suggests an archetype.
- **Walk me through it** — five-question wizard composes the answers into a theme.
- **Just exploring** — land on a sample result page to see what you ship away with.

Every door drops you at the same result screen: a copy-pasteable CSS block (role tokens + 12-step OKLCH accent ramp), install commands for your package manager, and a share URL that encodes the theme.

Paste the snippet into your global stylesheet *after* the `@import "@devalok/shilp-sutra/css";` line. That's the whole flow — no `tailwind.config.ts`, no theme provider, no JS bundle.

The rest of this doc covers what to do if the Themer doesn't expose a token you need to override (font stack, spacing scale, focus ring) — fall through to the hand-written cases below.

## How tokens layer

Shilp Sutra's tokens are organized in three tiers:

1. **Primitives** (`primitives.css`) — raw OKLCH palette values. Private. You should not need to touch these.
2. **Semantic** (`semantic.css`) — intent-based mappings (`--color-accent-9`, `--color-surface-2`, `--font-sans`). Public, exposed to Tailwind 4's `@theme`.
3. **Utility output** — Tailwind generates classes (`bg-accent-9`, `text-surface-fg`, `font-sans`) from the semantic layer.

To override a token, redefine it AFTER the design-system import. The cascade does the rest.

```css
@import "tailwindcss";
@import "@devalok/shilp-sutra/css";

@theme {
  /* Overrides go here */
  --color-accent-9: oklch(0.55 0.22 195);
}
```

`@theme` is the Tailwind 4 directive that registers a CSS variable AND auto-generates the matching utility (so `bg-accent-9` picks up the override).

## Common overrides

### Change the accent color

The accent scale runs from `--color-accent-1` (lightest) to `--color-accent-12` (darkest). Step 9 is the saturated default-button background, step 11 is on-tint text.

To swap to teal:

```css
@theme {
  --color-accent-1: oklch(0.985 0.005 195);
  --color-accent-2: oklch(0.96 0.012 195);
  --color-accent-3: oklch(0.92 0.025 195);
  --color-accent-4: oklch(0.88 0.04 195);
  --color-accent-5: oklch(0.82 0.07 195);
  --color-accent-6: oklch(0.74 0.10 195);
  --color-accent-7: oklch(0.66 0.14 195);
  --color-accent-8: oklch(0.60 0.17 195);
  --color-accent-9: oklch(0.54 0.22 195);
  --color-accent-10: oklch(0.49 0.21 195);
  --color-accent-11: oklch(0.42 0.16 195);
  --color-accent-12: oklch(0.20 0.05 195);
}

.dark {
  --color-accent-9: oklch(0.62 0.21 195);
  /* ...override remaining steps for dark mode */
}
```

For a quick swap without redoing the full scale, only override step 9 (background) and step 11 (foreground). Other steps will still reference the original chroma — visually mismatched but functional.

### Shape presets (`[data-shape]`)

The simplest way to change roundness for the whole UI is to set a `data-shape` attribute on the document (or any subtree). Three presets ship by default — `sharp`, `slightly-rounded` (the default if no attribute), and `rounded`. Pill shapes (Badge, Switch, Slider, Avatar circle) stay pill in every preset.

```html
<!-- Whole-app, sharp/technical feel -->
<html data-shape="sharp">

<!-- Whole-app, soft/consumer feel -->
<html data-shape="rounded">
```

You can scope it to a subtree if a particular section wants different shape language than the rest:

```tsx
<div data-shape="sharp">
  <DeveloperConsole />
</div>
```

Visual feel:

| Preset | Identity | Comparable to |
|---|---|---|
| `sharp` | Technical, precise, "serious software" | Vercel, Linear, terminal UIs |
| `slightly-rounded` (default) | Modern SaaS neutral | shadcn default, Stripe, Notion sidebar |
| `rounded` | Friendly, soft, consumer | iOS, Notion content, modern startup landings |

### Custom radius — override a role token

If a preset doesn't fit, you can override any semantic radius role token directly. Components reference these role tokens (not the primitive scale), so a single override propagates everywhere.

```css
/* Tighten controls only; leave overlays / surfaces alone */
:root {
  --radius-control: 4px;
}

/* Or scoped to a subtree */
.checkout {
  --radius-control: 8px;
  --radius-surface: 20px;
}
```

The role tokens (defaults shown — the "slightly-rounded" preset):

| Token                    | Default | Used by |
|--------------------------|---------|---------|
| `--radius-control`       | 6px     | Button, Input, Select, Tabs trigger, Toggle, Code block |
| `--radius-control-inner` | 2px     | Checkbox box, ±/close buttons, inline Code |
| `--radius-surface`       | 10px    | Card, Alert, Accordion |
| `--radius-overlay-sm`    | 6px     | Tooltip, Toast |
| `--radius-overlay`       | 10px    | Popover, HoverCard, DropdownMenu / ContextMenu / Menubar content, listboxes |
| `--radius-overlay-lg`    | 16px    | Dialog, AlertDialog, Sheet, BottomSheet, ColorInput picker |
| `--radius-pill`          | 9999px  | Badge, StatusDot, Radio, Switch, Slider, Progress, Avatar circle |
| `--radius-bubble`        | 24px    | ChatMessage bubble |

### Build your own preset

Define your own `[data-shape="…"]` block and swap to it whenever you want:

```css
[data-shape="brand-soft"] {
  --radius-control:        8px;
  --radius-control-inner:  3px;
  --radius-surface:        14px;
  --radius-overlay-sm:     8px;
  --radius-overlay:        14px;
  --radius-overlay-lg:     20px;
  --radius-pill:           9999px;
  --radius-bubble:         28px;
}
```

```html
<html data-shape="brand-soft">
```

### Change the primitive radius scale (advanced)

If you're rebuilding the entire system rather than just rebranding, you can also override the primitive scale that the role tokens reference:

```css
@theme {
  --radius-ds-sm: 0.25rem;
  --radius-ds-md: 0.5rem;
  --radius-ds-lg: 0.75rem;
  --radius-ds-xl: 1rem;
  --radius: 0.5rem;          /* unsuffixed — generates bare `rounded` */
}
```

Most consumers should NOT touch this — overriding the role tokens above is the cleaner path.

### Change fonts

The design system's font families are CSS variables in `semantic.css`:

- `--font-sans` — Inter (UI and body text)
- `--font-body` — Inter (body text where a component asks for it by name)
- `--font-display` — Manrope, falling back to Inter (headings: `Text` `heading-*` variants and the heading typography utilities)
- `--font-accent` — Ranade (optional display accent, for brand moments only)
- `--font-mono` — `"SF Mono", "Fira Code", monospace` (a system stack; no mono font file ships with the package)

Inter, Manrope and Ranade ship as WOFF2 files in the package (`fonts/`) and load through `@devalok/shilp-sutra/css`. Override only the variables you want to change; the rest keep their defaults.

To swap with `next/font`:

```tsx
// app/layout.tsx (Next.js App Router)
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

const fontSans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });
const fontDisplay = Plus_Jakarta_Sans({ subsets: ["latin"], weight: "700", variable: "--font-display" });
const fontMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

For Vite/Remix/Astro/TanStack, drop the `@font-face` declarations into the global CSS and override the variables:

```css
@font-face {
  font-family: "Plus Jakarta Sans";
  src: url("/fonts/PlusJakartaSans-Variable.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

@theme {
  --font-sans: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
}
```

### Change the spacing scale

The DS spacing scale runs `--spacing-ds-00` (0) to `--spacing-ds-12` (highest). Each step roughly doubles. The Tailwind classes are `p-ds-04`, `m-ds-08`, `gap-ds-03`, etc.

```css
@theme {
  --spacing-ds-00: 0;
  --spacing-ds-01: 0.125rem;
  --spacing-ds-02: 0.25rem;
  --spacing-ds-03: 0.5rem;
  --spacing-ds-04: 0.75rem;
  --spacing-ds-05: 1rem;
  /* etc. */
}
```

Most consumers should not touch this. The DS scale is tuned for the typography rhythm; changing one step without re-tuning typography looks visually off.

### Change a single shadow

```css
@theme {
  --shadow-raised: 0 1px 2px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);
}
```

Available shadows: `--shadow-raised`, `--shadow-overlay`, `--shadow-floating`, `--shadow-brand`. Each is a multi-layer composite — overriding one without considering its layers usually produces flat-looking shadows.

## Choose how the current item is marked

Side menus, lists, folder trees, vertical tabs and table rows mark the current or picked item in the same way. Its words are always heavier, and they take no more room than before, so nothing moves. One setting adds more:

| Value | What people see | Use it when | Weak side |
|---|---|---|---|
| `icon` (default) | Heavier words, plus the filled icon you pass | Most apps. It is the calmest | An item without an icon has only its heavier words |
| `block` | A grey block | People must find their place at a glance, or the menu has no icons | Pointing at another item also turns that item grey |
| `dot` | A small dot at the end, in your accent colour | Quiet screens with short names | A dot often means unread, or a status. Don't use it where items also show those |
| `tick` | A tick at the end | People pick things: options, files, rows | In a menu or beside a task, it can read as done |

Set it once for the whole app, on `<html>`:

```html
<html data-selected-mark="block">
```

Or for one part of a page, on any element. The nearest one counts. `Sidebar`, `MasterDetail`, `TreeView`, `TabsList`, `Table` and `DataTable` also take it as a prop:

```jsx
<TreeView selectedMark="tick" items={files} />
```

### Add the accent colour

The words and the icon of the current item are in the normal text colour. To give them the accent colour of your theme, set `data-selected-color`. It works with each of the four marks:

```html
<html data-selected-color="accent">
```

The same components take it as a prop, and `neutral` takes the colour away again for one place:

```jsx
<Sidebar selectedColor="accent" />
```

- The colour is `--color-accent-11`, so change step 11 too when you change your accent. The palettes that come with the package have a contrast of at least 4.5:1 on the page, on a panel, under the pointer and on the grey block, in light and dark.
- With an accent, links have this same colour. Keep `neutral` where the current item stands among links.
- BottomNavbar, Combobox, MultiSelectPopover and MemberPicker have no prop, but follow the attribute. The lists of the last three open directly inside `<body>`, so they follow it only on `<html>` or `<body>`, not on a part of the page.
- In a table, only the name takes the colour. A cell with a colour of its own keeps it.
- In Windows high contrast the setting does nothing.

### Good to know

- Filled icons are yours to pass. TreeView has `selectedIcon` and BottomNavbar has `activeIcon`. In a `SidebarMenuButton`, choose the icon yourself: `<Icon icon={isActive ? IconHomeFilled : IconHome} />`.
- With `icon`, the open row in a `MasterDetail` list also ends in a small arrow. The other marks replace it.
- A table row that starts with a checkbox gets no second tick.
- In a table, the mark is on the name: the first column of your data. Don't hide that column on small screens.
- Its colours and sizes are tokens, such as `--selected-dot-color`, `--selected-block-color` and `--selected-text-color`. Set them in your own CSS to change every mark at once.
- In a sidebar collapsed to icons, `icon` shows only the filled icon. With an outline icon there would be nothing to see, so that item gets the grey block. This works with Tabler's filled icons. Icons from another set always get the block.
- With Windows high contrast on, every mark also has an outline.
- The mark is only for the eye. The components set `aria-current` or `aria-selected` themselves. In a plain `Table`, show a ticked checkbox in the row.

## Light + dark in lockstep

Every override should consider both modes. Pattern:

```css
@theme {
  --color-accent-9: oklch(0.54 0.22 195);
  --color-accent-fg: oklch(0.99 0 0);
}

/* Dark mode override */
.dark {
  --color-accent-9: oklch(0.62 0.21 195);
  --color-accent-fg: oklch(0.10 0 0);
}
```

`.dark` is a regular class selector — its specificity is higher than `:root`/`@theme` body, so dark-mode overrides win when the class is active.

## High contrast (`[data-contrast]`)

WCAG 2.2 SC 1.4.11 asks for **3:1** between a control's edge and its background.
The default control edge here is **2.00:1** in light and **2.08:1** in dark — a
deliberately softer look, and deliberately under that bar. It is recorded as
`CONTROL-EDGE-BELOW-AA` in the deviations register.

Set `data-contrast="high"` to opt into edges that clear the threshold:

```html
<!-- whole app -->
<html data-contrast="high">
```

```tsx
{/* or one region — a data-entry screen inside an otherwise soft product */}
<div data-contrast="high">
  <InvoiceForm />
</div>
```

| | control edge, light | control edge, dark |
|---|---|---|
| default | `#b7b7b7` — 2.00:1 | `#4c4c4c` — 2.08:1 |
| `data-contrast="high"` | `#868686` — **3.64:1** | `#767676` — **3.93:1** |

It affects Input, Textarea, Select, Combobox, Checkbox, Radio, Switch,
NumberInput and outlined Button — anything using the control-edge tier. It does
**not** touch decorative borders (card and panel hairlines stay soft), and it
does not touch the chromatic ramps, so an outlined Button on a colour is
unchanged.

Composes with everything else — it is a plain attribute, like `.dark` and
`data-shape`:

```html
<html class="dark" data-shape="sharp" data-contrast="high">
```

**Two things worth knowing.**

If you override the neutral ramp, high contrast follows automatically — the
block resolves `--neutral-8` / `--neutral-9` by name rather than hard-coding
hexes, so a rebrand gets a correctly-scaled high-contrast mode for free.

If you want the *opposite* — compliant edges everywhere, with no attribute to
remember — set the tokens directly and skip the attribute entirely:

```css
:root {
  --color-surface-border-interactive:        var(--neutral-8);
  --color-surface-border-interactive-strong: var(--neutral-9);
}
```

That is worth considering. A default is what most products ship, so leaving the
attribute unset means shipping the edge that misses 1.4.11.

## Density (`[data-density]`)

Body text ships at comfortable spacing. If your product is data-dense — a
table-heavy console, an inbox, an admin surface — set `data-density="compact"`
and the four body variants retune together.

```html
<!-- whole app -->
<html data-density="compact">
```

```tsx
{/* or one region — a dense table inside an otherwise comfortable product */}
<div data-density="compact">
  <DataTable … />
</div>

{/* and back out again, at any depth */}
<div data-density="comfortable">
  <ArticleBody />
</div>
```

**Reach for this instead of dropping to raw `text-ds-*` sizes.** A raw size
token carries size only — no weight, no leading, no tracking — so every site
that uses one silently opts out of the type tuning. One app accumulated 771 of
them chasing density. This is the supported route.

| Variant | Size | Comfortable (default) | Compact |
|---|---|---|---|
| `text-body-lg` | 16px | 24px / `-0.01em` | **22.4px / `-0.02em`** |
| `text-body-md` | 14px | 21px / `0` | **19.6px / `-0.01em`** |
| `text-body-sm` | 12px | 18px / `+0.01em` | **16.8px / `0`** |
| `text-body-xs` | 10px | 15px / `+0.02em` | **14px / `+0.01em`** |

Line height moves from `--leading-ds-relaxed` (1.5) to `--leading-ds-normal`
(1.4) — **-6.7% of vertical rhythm**, roughly two extra rows on a 40-row list.
Tracking tightens by a constant `-0.01em`, which is worth about 1% of line
width. The leading is the part you will actually see.

Composes with everything else — it is a plain attribute, like `.dark`,
`data-shape` and `data-contrast`:

```html
<html class="dark" data-shape="sharp" data-contrast="high" data-density="compact">
```

**Three things worth knowing.**

**It touches body text only.** Headings, labels, caption, overline and code are
unchanged. Headings are already tight and are set once per screen; labels and
overline are deliberately spaced (`0.06em` / `0.08em`) so they stay scannable,
and tightening them would work against that.

**It does not change `leading-ds-relaxed`.** If you wrote that utility, you
asked for 1.5 by name and you still get 1.5, inside compact or out. Only the
`text-body-*` composites move.

**Compact reflows.** Tracking is optical; leading is layout. Re-check any
fixed-height row, `line-clamp`, or hand-measured container after switching.
Also note WCAG 2.2 SC 1.4.8 (Visual Presentation, **AAA**) asks for line
spacing of at least 1.5 within paragraphs — the default meets it, compact does
not. That is a reasonable trade for a dense product UI and a bad one for
reading copy, so scope it to the screens that need it rather than setting it on
`<html>` for a content-heavy app. SC 1.4.12 (Text Spacing, AA) is unaffected:
it asks that content survive a *user* override up to 1.5, which is unchanged.

### Build your own density

Both blocks are plain attribute selectors, so you can define a third:

```css
[data-density="ultra"] {
  --typo-body-lg-leading:  var(--leading-ds-snug);
  --typo-body-lg-tracking: -0.025em;
  --typo-body-md-leading:  var(--leading-ds-snug);
  --typo-body-md-tracking: -0.015em;
  --typo-body-sm-leading:  var(--leading-ds-snug);
  --typo-body-sm-tracking: -0.005em;
  --typo-body-xs-leading:  var(--leading-ds-snug);
  --typo-body-xs-tracking: 0em;
}
```

Declare it **after** `@import "@devalok/shilp-sutra/css"`. `[data-density]` and
`:root` have the same specificity (0,1,0), so source order is what decides —
the same rule that governs `[data-contrast]` and `.dark`.

## Forced colors (Windows high-contrast)

If you override semantic colors, the `@media (forced-colors: active)` block in `semantic.css` continues to remap to system keywords. Your override is ignored when the user is in high-contrast mode — this is the correct behavior.

If you need a custom forced-colors mapping, override inside `@media (forced-colors: active)`:

```css
@media (forced-colors: active) {
  :root {
    --color-accent-9: Highlight;
    --color-accent-fg: HighlightText;
  }
}
```

## Per-route theming

Apply a class on a wrapper element to scope token overrides:

```css
.theme-karm {
  --color-accent-9: oklch(0.55 0.22 195);
}
.theme-karm.dark,
.dark .theme-karm {
  --color-accent-9: oklch(0.62 0.21 195);
}
```

Then:

```tsx
<div className="theme-karm">
  <Button>Karm-themed</Button>
</div>
```

## What you cannot override via CSS variables

- The component DOM structure (use the `asChild` pattern or wrap the component to insert)
- The vendored Radix primitives' behavior
- Animation keyframes (override the `--animate-*` references via `@theme` — but the keyframe definitions themselves are package-private)

For deeper changes, fork the source or use the `className` prop with arbitrary Tailwind utilities to layer styling on top.

## Verifying an override

Open DevTools, inspect a component, and check the Computed tab for the variable's resolved value. The cascade origin column shows where the value came from — your override should appear there, not the package's default.

If the override isn't winning, check:

1. The `@theme` override comes AFTER `@import "@devalok/shilp-sutra/css";` in source order
2. There's no `!important` in the package overriding you (there isn't — file an issue if you find one)
3. The selector specificity matches the target (`.dark` class is on a parent of the inspected element, etc.)
