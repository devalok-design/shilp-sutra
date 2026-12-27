# BulkActionBar

- Import: @devalok/shilp-sutra/composed/bulk-action-bar
- Server-safe: No
- Category: composed

Floating selection toolbar for bulk actions — re-exported from `ui/bulk-action-bar`.

The implementation moved to `ui/bulk-action-bar` so `DataTable` could use it
(`ui/` may not import `composed/`). This path keeps working. **See
[ui/bulk-action-bar](../ui/bulk-action-bar.md) for the full reference**; it is
the canonical doc and this one only mirrors the surface.

## Props
    show: boolean (controls visibility)
    count: number (number of selected items — displayed in badge)
    onClearSelection: () => void
    actions: BulkActionBarAction[]
    totalCount: number (optional — total selectable items; enables "Select all")
    onSelectAll: () => void (optional — called by the "Select all" control)
    placement: "bottom" | "top" | "inline" (default: "bottom")
    className: string
    ...div attributes (forwardRef to the toolbar div; HTMLAttributes spread)

### BulkActionBarAction
    label: string
    icon: IconInput (optional — any icon component or element)
    onClick: () => void
    color: "accent" | "error" | "success" | "warning" | "info" | "neutral" (default: "accent")
    disabled: boolean (optional)
    loading: boolean (optional — pending spinner on the action)
    requiresConfirmation: boolean (optional — inline confirm before executing)
    confirmMessage: string (optional — default "Are you sure?")

## Defaults
    placement: "bottom"

## Example
```jsx
<BulkActionBar
  show={selected.length > 0}
  count={selected.length}
  onClearSelection={() => setSelected([])}
  actions={[
    { label: 'Archive', icon: IconArchive, onClick: archiveSelected },
    { label: 'Delete', icon: IconTrash, onClick: deleteSelected, color: 'error' },
  ]}
/>
```

## Accessibility
- Has the `toolbar` role and is named "Bulk actions". Pass `aria-label` to change the name.
- The bar is one Tab stop. Left and Right arrows move between its buttons and wrap around. Home and End go to the first and last.
- Escape clears the selection while focus is in the bar. If a confirmation is open, Escape closes that instead.
- A confirmation is announced and focus moves to "Confirm". After Cancel or Escape, focus drops to the page body.
- The bar is not announced when it appears. `bottom` and `top` place it at the end of the page, so it comes late in the Tab order. Use `placement="inline"` to keep it next to the list.

## Do and don't
- **Do** set `requiresConfirmation` on anything that can't be undone, and name the result in `confirmMessage`.
- **Do** put an action that stays enabled first. If the first control is disabled, Tab can't reach the bar.
- **Don't** add actions that don't apply to the selection. Put those in PageHeader.
- **Don't** fill it with rarely used actions. Keep a few here and put the rest in a DropdownMenu elsewhere on the page.

## Composability
- **Standalone floating toolbar** — use with DataTable, TreeView, or any selection-capable UI.
- **DataTable auto-integration:** DataTable's `bulkActions` prop renders this internally; `bulkActionsPosition` maps to `placement`.
- **Placement decides portalling** — `bottom` / `top` portal to the body, `inline` renders in flow.

## Gotchas
- Prefer importing from `@devalok/shilp-sutra/ui/bulk-action-bar`. This path is kept so existing imports do not break.
- **A bar that does not fit wraps.** The actions move below the count, and the close button stays at the end of the first row. Keep labels to a word or two.
- Portalled placements do not render during SSR; `inline` does.
- Inside a Dialog or Sheet use `placement="inline"`, or the portal escapes the overlay's stacking context.
