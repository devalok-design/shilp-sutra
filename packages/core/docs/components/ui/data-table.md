# DataTable

- Import: @devalok/shilp-sutra/ui/data-table
- Server-safe: No
- Category: ui

A table for real datasets, built on TanStack Table: sorting, filters, pagination, selection, inline editing and virtual rows.

## Props
    columns: ColumnDef<TData, TValue>[] (TanStack column definitions)
    data: TData[]
    className: string — class name for the wrapper div
    sortable: boolean — enable column sorting
    onSort: (key: string, direction: 'asc' | 'desc' | false) => void — server-side sort callback (enables manualSorting)
    filterable: boolean — enable per-column filters
    filterableColumns: string[] — restrict filter inputs to these column IDs (only with filterable; omit for all filterable columns)
    globalFilter: boolean — enable global search
    paginated: boolean — enable client-side pagination
    pagination: { page: number, pageSize: number, total: number, onPageChange: (page: number) => void } — server-side pagination (1-based page)
    pageSize: number (default 10)
    pageSizeOptions: number[] — page-size selector options (default [10, 20, 50, 100])
    selectable: boolean — enable row selection with checkboxes
    selectedIds: Set<string> — controlled selection state
    selectedMark: "icon" | "block" | "dot" | "tick" (how the selected row is marked; default: the nearest `data-selected-mark` above it, else "icon". See [Choose how the current item is marked](../../recipes/customize-brand.md#choose-how-the-current-item-is-marked))
    selectedColor: "neutral" | "accent" (the colour of its words and icon; default: the nearest `data-selected-color` above it, else "neutral")
    selectableFilter: (row: TData) => boolean — disable selection on certain rows
    getRowId: (row: TData) => string — custom row ID accessor
    onSelectionChange: (selectedRows: TData[], selectedIds: Set<string>) => void — does NOT fire on mount
    expandable: boolean — enable row expansion
    renderExpanded: (row: TData) => ReactNode — expanded row content
    singleExpand: boolean — only one row expanded at a time
    loading: boolean — show skeleton shimmer rows
    emptyState: ReactNode — custom empty state (takes precedence over noResultsText)
    noResultsText: string (default "No results.")
    stickyHeader: boolean — header sticks to the top of the table's own scroll box; pair it with maxHeight (virtualRows already has a 600px box). Without a height the table grows to its content and the header scrolls away with the page
    onRowClick: (row: TData) => void — row click handler (excludes interactive element clicks). Rows become Tab stops and fire it on Enter/Space
    rowClassName: (row: TData) => string | undefined — conditional per-row class (the <tr> of a table, the <li> with mobileView="list", the Card with mobileView="card")
    bulkActions: BulkAction<TData>[] — floating action bar on selection — { label, onClick, icon?: IconInput, color?: 'accent'|'error', disabled? }
    bulkActionsPosition: 'bottom' | 'top' | 'inline' — where the bulk-actions bar renders (default 'bottom')
    toolbar: boolean — show DataTableToolbar (column visibility, density, CSV export)
    enableExport: boolean — show the toolbar's Export CSV button (default true)
    onExport: (visibleRows: TData[]) => void — replace the built-in CSV export
    editable: boolean — enable double-click cell editing
    onCellEdit: (rowIndex: number, columnId: string, value: unknown) => void — fired on cell edit commit. rowIndex is the row's place in `data`
    virtualRows: boolean — virtualize rows for large datasets
    virtualRowHeight: number — ESTIMATED row height in px (default 48); real heights are measured after mount
    maxHeight: number — max height of the table's scroll box in px. Default 600 with virtualRows; with stickyHeader alone there is no cap unless you pass one
    mobileView: 'table' | 'list' | 'slide' | 'choose' | 'open' | 'card' — what the table becomes below the sm breakpoint (default 'table'). See "On a phone"
    totals: boolean — a last row with each column's `footer` (default false). With mobileView="choose" and "open" it has only the columns in view, and the word "Total" shows only if it is the `footer` of the title column
    columns[].meta.mobile: 'title' | 'value' | 'detail' | 'action' | 'hide' — the place of a column on a phone
    columns[].meta.mobileLabel: boolean — with mobileView="list", put the column's header before its value ("Due date 4 Dec")
    columnPinning: { left?: string[], right?: string[] }
    density: 'compact' | 'standard' | 'comfortable'

## Defaults
    pageSize=10, noResultsText="No results.", enableExport=true, mobileView='table', totals=false, virtualRowHeight=48, maxHeight=600 (virtualRows only), density='standard'

## Example
```jsx
import { DataTable } from '@devalok/shilp-sutra/ui/data-table'

<DataTable
  columns={[
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'email', header: 'Email' },
  ]}
  data={users}
  sortable
  onSort={(key, dir) => handleSort(key, dir)}
  pagination={{ page, pageSize: 20, total: totalCount, onPageChange: setPage }}
  loading={isLoading}
  emptyState={<EmptyState title="No users" />}
/>
```

## Accessibility
- Renders a real `<table>`. Sortable headers are buttons named "Sort by" plus the header text. Enter or Space goes through both orders and then back to unsorted. Text starts ascending, and numbers start descending. The header reports the current order.
- With `onRowClick`, Tab reaches each row and Enter or Space activates it. A screen reader is not told that the row can be pressed, so put a link or button in the row as well.
- Each row checkbox is named "Select row" plus the text of the row's first data cell, such as "Select row EMP-001". If that cell has no text, the name is only "Select row". The checkbox in the header selects the current page only.
- Editing a cell starts with a double click. There is no key for it. On a phone (`mobileView` `list`, `slide`, `choose` or `open`) each row has an Edit button instead.
- Buttons in a phone row carry the text of the title: "Edit Asha Textiles", "Details Asha Textiles". With `choose` a screen reader hears which columns show after each change.
- With `globalFilter`, a screen reader hears "3 rows found" or "No rows found" after a pause in typing. With server-side `pagination` it ends with "on this page", because the search sees only the loaded page. Results of the column filters are not announced, so show the number of results in a live region (`role="status"`).
- When the last or first page disables the pagination button you pressed, focus moves to the "Page 3 of 3" text. If your `onPageChange` moves focus, it stays where you put it.

## Do and don't
- **Do** put the text that identifies a row in its first data column. It names the row's checkbox.
- **Do** use plain text for each column `header`. It names the sort button, the filter field and the entry in the Columns menu.
- **Do** pass `aria-label` or visible text for any button you put in a cell, and include the row's name: "Edit Orbit redesign".
- **Don't** use `editable` as the one way to change a value on a wide screen, where it needs a double click. Add a row action that opens a Dialog with the same field.
- **Don't** rely on `onRowClick` with `mobileView="card"`, because cards don't run it. Put a Link in the first column.

## On a phone
Below the `sm` breakpoint (640px of screen width, not of the container) `mobileView` picks what the table becomes. The wide table does not change.

| `mobileView` | Shows | Use it to |
|---|---|---|
| `list` | One row each: the title, one value on the right, small details below | Find, read or pick a row: invoices, people, files |
| `slide` | Every column. The title stays while the rest slides sideways | Compare many figures across a row: a timesheet, a budget by month |
| `choose` | The title and one or two columns, with arrows and a menu to change them | Compare one figure down the rows: scores, rates, stock |
| `open` | The title and the value. A tap opens the rest of the row in place | Read a few rows in full: settings, orders with many fields |
| `card` | Every field of a row in a box | Two or three rows with long text |
| `table` | The wide table, which slides sideways | A table that already fits, with two or three narrow columns |

If you are not sure, start with `list`.

**Places of the columns.** Without `meta.mobile` the first column is the `title`, the first column with `meta.align: 'right'` is the `value`, a column without data (`id` and `cell` only) is an `action`, a column with `meta.hideBelow` is left out, and the others are `detail`. Set `meta.mobile` where that guess is wrong. It also wins over `hideBelow`. `choose` and `open` put the title first, wherever it is in `columns`. If no column is a title, the first one that shows takes its place, because the title names the row. Make one column the title: `list` writes two titles together without a space. A column inside a group is named after both: "Q1, Actual".

```jsx
<DataTable
  mobileView="list"
  sortable
  totals
  data={invoices}
  columns={[
    { accessorKey: 'number', header: 'Number', meta: { mobile: 'detail' } },
    { accessorKey: 'client', header: 'Client', footer: 'Total', meta: { mobile: 'title' } },
    { accessorKey: 'due', header: 'Due date', meta: { mobileLabel: true } },
    { accessorKey: 'amount', header: 'Amount', footer: sumOfAmounts, meta: { align: 'right' } },
  ]}
/>
```

**What moves on a phone** with `list`, `slide`, `choose` and `open`:
- Sorting, filters, the Columns list and Export CSV open in a panel from one button. The Columns list leaves out columns that never show on a phone (`meta.mobile: 'hide'` or `hideBelow`). The CSV has every column that the person did not hide, also the ones the phone form has no room for.
- `selectable` with `bulkActions` shows a Select button. The checkboxes appear after a tap on it and stay until Done. Until then a tap on a row picks it and does not run `onRowClick`. Without `bulkActions` the checkboxes always show.
- `editable` adds an Edit button to each row, with one panel for all fields of the row. `onCellEdit` runs once for each changed field. If your handler sorts `data` or removes rows, pass `getRowId`: the table then finds the row again before each call, and stops if it is gone. Without `getRowId` a row is known only by its place, so keep the order of `data` the same inside the handler and while the panel is open. If the handler throws, the fields after that one are not reported. If the phone is turned and its screen is then 640px wide or more, the panel closes and what was typed is lost.
- `renderExpanded` keeps working. With `open` it follows the fields.
- `onRowClick` runs on a tap. With `open` the tap opens the row, and an "Open" button in the row runs `onRowClick`. A row with nothing more to show does not open.
- `columnPinning` is not used. `slide` pins the title.
- `density` has no effect with `list` and `open`, where a row is a target for a finger.

## Composability
**Server vs client mode is prop-driven, not explicit.**
- Pass `onSort` → server-side sort (manual, rows stay in data order — you're responsible for re-fetching).
- Pass `pagination` object → server-side pagination (manual, pass total count).
- Omit both → client-side sort/pagination via TanStack react-table.
- Mix-and-match: `onSort` + no pagination = server sort + client pagination.

**Companion components:**
- `DataTableToolbar` — enabled via `toolbar={true}`. Provides column visibility, density switcher, CSV export. DataTable passes it the table instance and state as props. Rendered ABOVE the table automatically.
- `BulkActionBar` (floating) — appears when rows are selected AND `bulkActions` array is non-empty. Synced with `selectedIds`; shows count + action buttons.
- `EmptyState` from `@devalok/shilp-sutra/composed` — pass to `emptyState` prop. Takes precedence over `noResultsText` string.

**Controlled selection:**
- Pass `selectedIds` (Set<string>) + `onSelectionChange` for controlled row selection.
- Provide `getRowId: (row) => row.id` so selection survives data refetches (otherwise TanStack uses array index, which breaks on sort/filter).
- `selectableFilter: (row) => boolean` disables selection on specific rows (e.g. archived items).

**Row click model:**
- `onRowClick` fires on row-level click BUT excludes clicks on checkboxes, buttons, links, and inputs automatically. No manual `stopPropagation` needed for standard interactive elements. With `onRowClick` set, each row is also a Tab stop (`tabIndex=0`, row-level focus ring) and Enter or Space on the focused row calls it once; keys pressed inside those inner controls are left to them. For real navigation prefer `TableRowLink` (cmd/ctrl+click, middle-click, context menu work).

**Virtualization:** `virtualRows={true}` enables row virtualization via `@tanstack/react-virtual`. Turn it on for 1000+ row datasets. The table then scrolls inside its own 600px box; `maxHeight` changes that height. Rows stay in normal table flow (each windowed row is its own `<tbody>` measured by the virtualizer, with spacer row groups reserving the un-rendered remainder), so column widths keep tracking `<thead>` and `virtualRowHeight` is only the pre-measurement estimate.

**Virtualization + expansion:** `virtualRows` and `expandable` compose. Because each row group is measured, an expanded detail panel of any height contributes to the total scroll size and pushes the rows below it down. The reveal is instant in virtual mode (no height animation) — an animating height would fire a resize on every frame.

**Toolbar export:** the Export button renders whenever `toolbar` is on. The built-in CSV export walks `getFilteredRowModel()`, which under server-side `pagination` is only the current page — pass `onExport` to fetch the full set yourself, or `enableExport={false}` to drop the button.

**Density integration:** density is forwarded to `Table`'s `density` prop, which sets `--table-py` (compact 4 / standard 8 / comfortable 12px → rows ≈ 29 / 37 / 45px; header tracks it). DataTableToolbar's density switcher updates this at runtime; the prop sets the initial state only.

## Gotchas
- Barrel-isolated since v0.5.0 — must use `@devalok/shilp-sutra/ui/data-table`, NOT the `ui` barrel
- Requires @tanstack/react-table and @tanstack/react-virtual as peer dependencies
- When onSort is provided, sorting is manual (server-side) — rows stay in data order
- When pagination prop is provided, pagination is manual — pass total count
- selectedIds syncs via useEffect — provide getRowId for custom row IDs
- onRowClick does NOT fire when clicking checkboxes, buttons, links, or inputs
- Use density="compact" for Karm-style h-9 rows
- `virtualRows={true}` caps the table at 600px and scrolls it inside that box. Pass `maxHeight` for another height
- `stickyHeader` sticks inside the table's own scroll box, never to the page. Wrapping DataTable in your own `max-height` + `overflow-auto` div does NOT make the header stick (Table's `overflow-auto` wrapper sits between them); pass `maxHeight` instead
- `onSelectionChange` does NOT fire on mount, and does NOT fire when selection is synced from the `selectedIds` prop — only on genuine selection changes
- `filterableColumns` is ignored unless `filterable` is also set
- `rowClassName` returns are passed through `cn()` verbatim — a class that does not exist in the token set silently does nothing (use the real scale steps, e.g. `bg-error-3`, not invented names like `bg-error-subtle`)

## Changes
### Unreleased
- **Added** `mobileView` takes `list`, `slide`, `choose` and `open`. `card` and `table` are unchanged.
- **Added** `totals`: a last row with each column's `footer`.
- **Added** `meta.mobile` and `meta.mobileLabel` on a column.
- **Fixed** The CSV of an `expandable` table no longer has an empty `_expand` column.
- **Changed** A selected row has a heavier name instead of a filled background. The ticked box still shows the selection.
- **Added** `selectedMark`, to add a grey block, a dot or a tick to selected rows.
- **Added** `selectedColor`, to give its words and icon the accent colour of the theme.
- **Fixed** The line beside a pinned column stays visible while the table scrolls sideways.
- **Fixed** A grouped header spans its columns. With `filterable` a group no longer gets a filter field of its own.
- **Fixed** A column hidden with `meta.hideBelow` also hides its filter field.
- **Fixed** Rows with `onRowClick` were mouse-only. They are now Tab stops with a row-level focus ring, and Enter/Space activates them once (ignoring keys from inner checkboxes, buttons, links, inputs).
- **Fixed** The global search input (toolbar and standalone) had no visible focus. It now shows Input's `focus-visible` ring; its rest look is unchanged.
- **Fixed** `stickyHeader` did not stick: Table's `overflow-auto` wrapper was the header's scrollport and never scrolled vertically. That wrapper is now the single scroll box, capped by `maxHeight`; with `virtualRows` it replaces the old outer scroll div at the same height (600px default).
- **Added** `bulkActions[].icon?: IconInput` — icon rendered before the label in a bulk-action button.
- **Added** `bulkActionsPosition?: 'bottom' | 'top' | 'inline'` — where the bulk-actions bar renders (default `'bottom'`, matching prior behavior).

### v0.57.0
- **Fixed** `onSelectionChange` no longer fires on mount with `[]` — first-render guard added. Root cause of the cascade reported in #213.
- **Fixed** `virtualRows + expandable` was a silent no-op — the expanded row was only rendered on the non-virtual path. Virtual rows now render one measured `<tbody>` per windowed row (with spacer row groups for the remainder) so the expanded panel renders, contributes its real height to `getTotalSize()`, and cannot overlap the row below.
- **Changed** Virtual rows are no longer absolutely positioned with a forced `virtualRowHeight`; they sit in normal table flow at their measured height, so column widths track `<thead>`. `virtualRowHeight` is now the pre-measurement ESTIMATE.
- **Fixed** `enableExport` was stranded on `DataTableToolbar` and never wired through `DataTableProps`. Now exposed with an `onExport` override. Default is unchanged (`true`) — the Export button still renders whenever `toolbar` is on.
- **Fixed** `filterable + mobileView="card"` rendered no filter inputs — they now render above the card list in `DataTableCards` (card mode renders no `<thead>` for them to live in).
- **Added** `onSelectionChange` receives `selectedIds: Set<string>` as second argument — complement of the `selectedIds` prop.
- **Added** `filterableColumns?: string[]` — restrict filter inputs to specific column IDs.
- **Added** `rowClassName?: (row: TData) => string | undefined` — conditional row classes in table and card layouts.
- **Added** `enableExport?: boolean` — hide the toolbar's Export CSV button from `DataTableProps`.
- **Added** `onExport?: (visibleRows: TData[]) => void` — override built-in CSV with a custom export handler.

### v0.45.0
- **Fixed** Expander a11y per the expando-row spec: `aria-expanded` on the toggle button, visually-hidden "Expand rows" column header; chevron rotation uses `duration-fast-02 ease-productive-standard`.
- **Added** Expanded-row content animates open/closed (height + opacity via framer, `springs.smooth`), self-guarded with `useReducedMotion` — instant swap for reduced-motion users. Virtualized tables keep the instant reveal (a height animation would fight the virtualizer's measurements).
- **Changed** Density now drives Table's `--table-py` variable (rows ≈ 29 / 37 / 45px; was 29 / 53 / 85). Per-cell `cellPadding` threading removed from context.
- **Fixed** Hover/selected states visible on cards: row/sort-button/expander hover use `surface-panel-hover` (was the invisible `surface-panel`); expanded row is a `surface-base` recess; sticky header bg is `surface-panel`; empty state uses `py-ds-07` (was raw `h-24`).
- **Changed** Mobile card view composes `<Card size="sm" variant="outline">` (was a hand-rolled 12px bordered box).

### v0.29.0
- **Fixed** Controlled selection infinite re-render loop — inline `getRowId` callback caused `onSelectionChange` effect to fire every render, creating a setState cycle with `selectedIds`. Now uses a stable ref for `getRowId`.

### v0.16.1
- **Fixed** `serverPagination` object reference in `useCallback` dependency caused stale closure — now uses stable ref for `onPageChange`
- **Fixed** `onSelectionChange` effect fired every render due to `table` in dependency array — now derives selected rows directly
- **Fixed** `selectedRows` useMemo for bulk actions had same `table` dependency issue

### v0.16.0
- **Added** `onSort` callback for server-side sorting
- **Added** `emptyState` ReactNode slot
- **Added** `loading` prop with shimmer skeleton rows
- **Added** `selectedIds` + `selectableFilter` for controlled selection
- **Added** `pagination` prop for server-side pagination
- **Added** `singleExpand` prop
- **Added** `stickyHeader` prop
- **Added** `onRowClick` handler
- **Added** `bulkActions` floating action bar

### v0.5.0
- **Changed** (BREAKING) Removed from `@devalok/shilp-sutra/ui` barrel export — must use `@devalok/shilp-sutra/ui/data-table`

### v0.1.1
- **Fixed** `useEffect` exhaustive-deps with proper dependency array

### v0.1.0
- **Added** Initial release
