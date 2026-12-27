# DataTableToolbar

- Import: @devalok/shilp-sutra/ui/data-table-toolbar
- Server-safe: No
- Category: ui

The controls above a data table: search, column visibility, row density and CSV export.

## Props
    table: Table<TData> (TanStack table instance)
    globalFilter: boolean
    globalFilterValue: string
    onGlobalFilterChange: (value: string) => void
    density: 'compact' | 'standard' | 'comfortable'
    onDensityChange: (density: Density) => void
    enableExport: boolean — show the Export CSV button (default true)
    onExport: (visibleRows: TData[]) => void — replaces the built-in CSV logic; receives the currently visible filtered rows

## Defaults
    enableExport=true, globalFilter=false

## Example
```jsx
import { DataTableToolbar } from '@devalok/shilp-sutra/ui/data-table-toolbar'

<DataTableToolbar
  table={table}
  globalFilter
  globalFilterValue={filterValue}
  onGlobalFilterChange={setFilterValue}
  density={density}
  onDensityChange={setDensity}
  enableExport
/>
```

## Accessibility
- The search field is named "Search all columns". Typing filters the table, but the result is not announced.
- "Columns" opens a menu of checkbox items. Arrow keys move through it, and Enter or Space shows or hides a column. The menu closes after each choice and focus goes back to the button.
- The density button includes the current density in its name. Each press moves to the next one: compact, standard, comfortable.
- Each control is its own Tab stop.

## Do and don't
- **Do** give columns a plain text `header`. Without one, the Columns menu shows the column id.
- **Do** set `enableHiding: false` on a column people need to identify a row, such as the name.
- **Don't** leave Export on when the table holds one page of server data. Pass `onExport` to fetch the rest, or set `enableExport={false}`.
- **Don't** build one for a normal DataTable. Use its `toolbar` prop.

## Composability
- **Companion to DataTable** — typically enabled via DataTable's `toolbar={true}` prop (which auto-renders this internally). Use DataTableToolbar directly only if you're building a custom DataTable integration that needs the toolbar positioned/styled differently.
- **Reads table state via the `table` instance** (TanStack react-table) — you must pass it. For the auto-rendered version inside DataTable, this wiring is automatic.
- **Feature toggles:** `globalFilter` (search across all columns), density switcher (compact/standard/comfortable row heights), CSV export. Search and export can be turned off. The density switcher is part of the toolbar.
- **Density changes are runtime** — the switcher calls `onDensityChange`. Inside DataTable, that updates the state its `density` prop started with.

## Gotchas
- Barrel-isolated since v0.5.0 — must use `@devalok/shilp-sutra/ui/data-table-toolbar`, NOT the `ui` barrel
- Companion to DataTable — provides column visibility, density toggle, and CSV export controls
- Requires @tanstack/react-table as a peer dependency
- Prefer DataTable's `toolbar={true}` prop over rendering this directly

## Changes
### v0.57.0
- **Added** `onExport?: (visibleRows: TData[]) => void` — when provided, replaces the built-in CSV logic. Same signature as `DataTable`'s `onExport`, so the prop forwards straight through.

### v0.5.0
- **Changed** (BREAKING) Removed from `@devalok/shilp-sutra/ui` barrel export — must use `@devalok/shilp-sutra/ui/data-table-toolbar`

### v0.1.0
- **Added** Initial release
