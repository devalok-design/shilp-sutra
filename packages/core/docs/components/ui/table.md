# Table

- Import: @devalok/shilp-sutra/ui/table
- Server-safe: Yes
- Category: ui

Styled HTML table parts for simple, static data. Use DataTable when you need sorting, paging or selection.

## Props
    density: "compact" | "standard" (default) | "comfortable" — sets --table-py (4 / 8 / 12px vertical cell padding → rows ≈ 29 / 37 / 45px); header height tracks it
    striped: boolean (opt-in zebra — even body rows get the faintest surface step; hairline separators remain the default row cue)
    selectedMark: "icon" | "block" | "dot" | "tick" (how the selected row is marked; default: the nearest `data-selected-mark` above it, else "icon". See [Choose how the current item is marked](../../recipes/customize-brand.md#choose-how-the-current-item-is-marked))
    selectedColor: "neutral" | "accent" (the colour of its words and icon; default: the nearest `data-selected-color` above it, else "neutral")
    containerProps: HTMLAttributes<HTMLDivElement> — props for the scroll wrapper `<div>` (`relative w-full overflow-auto`); className and style merge in. Give it a max-height to make the table its own vertical scroller with a sticky header
    containerRef: Ref<HTMLDivElement> — ref to that scroll wrapper (e.g. a virtualizer's scroll element)

### TableCell / TableHead
    numeric: boolean (right-align + tabular figures; header follows the column. Identifier-numbers — dates, phones, IDs — stay left)

### TableRowActions
    persist: boolean (always show instead of hover/focus reveal)
    Reveal is opacity-based: buttons stay in the tab order permanently, appear on row hover AND :focus-within, and are always visible on touch (pointer-coarse). Give the column a visually-hidden header.

### TableRowLink (separate import: ui/table-row-link — client component)
    href: string (required)
    stretch: boolean (default: true)
    A real anchor placed in the row's primary cell (`<TableCell className="relative">`), stretched across the row via a pseudo-element — cmd/ctrl+click, middle-click, and context menu work, unlike onClick-on-row. Keyboard focus draws a row-level ring. Other interactive elements in the row need `className="relative z-[1]"`. `stretch={false}` = title-only link (keeps row text selectable).

## Compound Components
    Table (root <table>)
      TableHeader (<thead>)
        TableRow (<tr>)
          TableHead (<th>)
      TableBody (<tbody>)
        TableRow (<tr>)
          TableCell (<td>)
      TableFooter (<tfoot>)
      TableCaption (<caption>)

## Example
```jsx
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Project Alpha</TableCell>
      <TableCell><Badge color="success">Active</Badge></TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## Accessibility
- Renders a real `<table>`, and each `TableHead` is marked as a column header.
- The table has no name of its own. Add a `TableCaption`, or pass `aria-label`.
- If the first cell names the row, use `<TableHead scope="row">` for it, so a screen reader reads it with the other cells.
- `TableRowActions` buttons are in the Tab order even while hidden. They show when focus enters the row, and stay visible on touch screens.

## Do and don't
- **Do** set `numeric` on both the header and the cells of a column of amounts.
- **Do** write a status as text, in a Badge for example, so that colour is not the only sign.
- **Don't** add sorting, paging or selection by hand. Use DataTable.
- **Don't** put `onClick` on a row to open a page. Use TableRowLink.

## Composability
- **Server-safe pure HTML wrappers** — Table and sub-components are thin semantic wrappers around `<table>`, `<thead>`, `<tbody>`, etc. No state, no context. Safe in RSC trees.
- **Table vs DataTable:** Table is presentational — you control every row, cell, header. DataTable (from `ui/data-table`) is feature-rich — sorting, filtering, pagination, selection, virtualization built in. Pick by whether you need that machinery.
- **Use cases for bare Table:** Static data displays, marketing comparison tables, documentation tables, small lists where DataTable would be overkill.
- **Composes with UI primitives inside cells:** Badge for status pills, Avatar for user cells, IconButton for row actions, Dot for state indicators. All server-safe if the table is server-rendered.
- **TableCaption** renders as HTML `<caption>` — useful for a summary description that screen readers announce before the table content.

## Cell recipes

**Density → content mapping.** Rows grow silently when cell content is taller than the text line; pick content size by density:

| Density | Row target | Avatar | Badge | Notes |
|---|---|---|---|---|
| compact | ~29px | none — text only | `xs` | identity = text, no chrome |
| standard | ~37px | `xs` (24px) | `xs` | **single-line** identity only; an `sm` avatar grows rows to ~49px — don't |
| comfortable | ~45px | `xs` or `sm` | `xs`/`sm` | the only density for **two-line** identity (name + email) — industry rule (Carbon): two-line content belongs in the tallest rows only |

Rule of thumb (matches Carbon/Setproduct): avatar ≈ row height − 16px of breathing room.

**User cell** (avatar + two-line identity, both lines truncate — use `density="comfortable"`):
```jsx
<TableCell>
  <div className="flex items-center gap-ds-03 min-w-0">
    <Avatar size="xs"><AvatarFallback>GK</AvatarFallback></Avatar>
    <div className="min-w-0 leading-ds-tight">
      <TruncatedText as="p" className="font-medium">Goutham Krishnan</TruncatedText>
      <TruncatedText as="p" mode="middle" className="text-ds-sm text-surface-fg-muted">goutham@devalok.in</TruncatedText>
    </div>
  </div>
</TableCell>
```

**Tag group with overflow** — cap visible badges, spill to a muted `+N`; never let badges wrap:
```jsx
<div className="flex items-center gap-ds-02">
  {tags.slice(0, 2).map((t) => <Badge key={t} color="neutral" size="xs">{t}</Badge>)}
  {tags.length > 2 && <span className="text-ds-sm text-surface-fg-subtle">+{tags.length - 2}</span>}
</div>
```

**Money cell** — `text-right tabular-nums` (DataTable: column meta `align: 'right'`). Keep a consistent number of decimal places per column — that's what actually aligns decimals. Negatives: never color alone — pair red with a minus sign or accounting parentheses `(1,500)`.
**Qualitative numbers stay left** — dates, phone numbers, zip codes, IDs are identifiers, not quantities; only true quantities right-align.
**Empty value** — muted dash, plus hidden text for screen readers: `<span aria-hidden="true" className="text-surface-fg-subtle">—</span><VisuallyHidden>No value</VisuallyHidden>`. Don't leave cells blank.

See the `RichCells` story for all of these live.

## Gotchas
- Table headers automatically have scope="col" for screen reader navigation
- For anything beyond trivial display, prefer DataTable — don't rebuild sorting/pagination/selection on top of bare Table
- Inside a Card, first/last cells inherit `--card-spacing` so edge columns align with the card's slots; standalone tables fall back to 12px edges
- Numeric columns: add `text-right tabular-nums` (DataTable does this via column meta `align: 'right'`)
- `<TableRow data-state="selected">` makes the name in a selected row heavier, and adds the `selectedMark`. The name is the first cell without a checkbox, or the cell with `data-row-name`. Show a ticked checkbox in the row too, because the mark is not announced
- A `sticky top-0` header sticks to its NEAREST scroll container, and Table's wrapper always is one (`overflow-auto`, for horizontal scroll). A height on an outer div therefore never makes the header stick: put the height on the wrapper with `containerProps={{ style: { maxHeight: 400 } }}`

## Changes
### Unreleased
- **Added** `containerProps` and `containerRef` for the scroll wrapper `<div>`, so a Table can be its own vertical scroller and a sticky header sticks.
- **Changed** A selected row has a heavier name instead of a filled background. Stripes and hover look the same on selected and other rows.
- **Added** `selectedMark`, to add a grey block, a dot or a tick to selected rows.
- **Added** `selectedColor`, to give its words and icon the accent colour of the theme.

### v0.45.0
- **Added** `TableRowLink` (ui/table-row-link) — real-anchor whole-row navigation with pseudo-element stretch (Safari-safe: anchored to the cell, clipped by the table's `overflow-x-clip`), row-level focus ring, `stretch={false}` title-only mode.
- **Added** `TableRowActions` — hover/focus-revealed action cluster (opacity reveal, permanently tabbable, `:focus-within` + touch fallbacks, `persist` mode).
- **Added** `numeric` prop on TableCell/TableHead — right-align + tabular figures.
- **Fixed** TableFooter background was `color-mix(surface-panel 50%)` — invisible on cards (same mis-mapped shadcn `muted/50` family as the row hover). Now a `surface-base` band with a top hairline.
- **Fixed** Selected+hover tie: selected rows get an explicit `hover:bg-accent-4` step (hover and selected previously tied on specificity).
- **Added** Cell recipes section (user cell, tag overflow, money, empty-dash) + density→avatar mapping; `RichCells` / `SelectedRows` stories.
- **Added** `density` prop (`compact | standard | comfortable`) via `--table-py`; header height tracks density instead of a fixed 40px
- **Added** `striped` prop — opt-in zebra
- **Changed** Rows regain their hairline separator (`border-b border-surface-border-subtle` — lost in the original port) and hover becomes visible on cards (`hover:bg-surface-panel-hover`, was the invisible `surface-panel`)
- **Changed** Cells: `px-ds-04` interior, first/last cells read `--table-edge` (= `--card-spacing` inside a Card); header drops to `text-ds-sm` muted
- **Changed** Default vertical rhythm tightens: standard rows ~53px → ~37px

### v0.18.0
- **Added** `TableProps`, `TableRowProps`, `TableCellProps` type exports

### v0.17.0
- **Fixed** TableCell: Added `px-ds-03` horizontal padding — was `px-0`, causing content to hug container edges

### v0.1.0
- **Added** Initial release
