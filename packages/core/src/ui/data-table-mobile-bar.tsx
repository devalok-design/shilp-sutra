'use client'

import { IconAdjustmentsHorizontal } from '@tabler/icons-react'
import { type Table, type VisibilityState } from '@tanstack/react-table'
import * as React from 'react'

import { Button } from './button'
import { Checkbox } from './checkbox'
import { getColumnLabel, isDataColumn, SearchResultsStatus, useDataTableContext } from './data-table-context'
import { Input } from './input'
import { Label } from './label'
import { BottomSheet } from './lib/bottom-sheet'
import { RadioGroup, RadioGroupItem } from './radio'
import { SearchInput } from './search-input'
import { SegmentedControl } from './segmented-control'

/** The two directions in words that fit the values: "A to Z", "Oldest first". */
export function getDirectionLabels(sample: unknown): { asc: string; desc: string } {
  if (sample instanceof Date || (typeof sample === 'string' && /^\d{4}-\d{2}-\d{2}/.test(sample))) {
    return { asc: 'Oldest first', desc: 'Newest first' }
  }
  if (typeof sample === 'number' || typeof sample === 'bigint') {
    return { asc: 'Lowest first', desc: 'Highest first' }
  }
  if (typeof sample === 'string') return { asc: 'A to Z', desc: 'Z to A' }
  return { asc: 'Ascending', desc: 'Descending' }
}

const UNSORTED = '_unsorted'

const rowCount = (count: number) => `${count} ${count === 1 ? 'row' : 'rows'}`

function PanelSection({ title, id, children }: { title: string; id: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-ds-03">
      <h3 id={id} className="text-heading-xs text-surface-fg">{title}</h3>
      {children}
    </section>
  )
}

/** Sorting, column filters, visible columns and export, in one sheet. */
function SortFilterPanel<TData>({
  table,
  open,
  onOpenChange,
  title,
  showColumns,
  columnVisibility,
  onExport,
  onePage,
}: {
  table: Table<TData>
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  showColumns: boolean
  columnVisibility: VisibilityState
  onExport?: () => void
  onePage: boolean
}) {
  const { sortable, filterable, filterableColumns } = useDataTableContext<TData>()
  const id = React.useId()
  const columns = table.getAllLeafColumns().filter((column) => isDataColumn(column.id))
  const sortableColumns = sortable ? columns.filter((column) => column.getCanSort()) : []
  const filterFields = filterable
    ? columns.filter((column) =>
        filterableColumns
          ? filterableColumns.includes(column.id)
          : !!column.accessorFn && column.columnDef.enableColumnFilter !== false,
      )
    : []
  const hideableColumns = showColumns ? columns.filter((column) => column.getCanHide()) : []

  const sorted = table.getState().sorting?.[0]
  const sample = sorted
    ? table.getCoreRowModel().rows.map((row) => row.getValue(sorted.id)).find((value) => value != null)
    : undefined
  const directions = getDirectionLabels(sample)
  const isChanged = !!sorted || table.getState().columnFilters.length > 0
  const count = table.getFilteredRowModel().rows.length

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title}>
      <div className="flex flex-col gap-ds-06 pt-ds-03">
        <h2 className="text-heading-sm text-surface-fg">{title}</h2>

        {sortableColumns.length > 0 && (
          <PanelSection title="Sort by" id={`${id}-sort`}>
            <RadioGroup
              aria-labelledby={`${id}-sort`}
              className="gap-0"
              value={sorted?.id ?? UNSORTED}
              onValueChange={(value) =>
                table.setSorting(
                  value === UNSORTED
                    ? []
                    : [{ id: value, desc: table.getColumn(value)?.getFirstSortDir() === 'desc' }],
                )
              }
            >
              {[{ id: UNSORTED, label: 'Original order' }, ...sortableColumns.map((column) => ({ id: column.id, label: getColumnLabel(column) }))].map(
                (option) => (
                  <label key={option.id} className="flex min-h-11 cursor-pointer items-center gap-ds-03 text-body-md text-surface-fg">
                    <RadioGroupItem value={option.id} size="sm" />
                    {option.label}
                  </label>
                ),
              )}
            </RadioGroup>
            {sorted && (
              <SegmentedControl
                aria-label="Direction"
                fullWidth
                value={sorted.desc ? 'desc' : 'asc'}
                onValueChange={(value) => table.setSorting([{ id: sorted.id, desc: value === 'desc' }])}
                options={[
                  { id: 'asc', text: directions.asc },
                  { id: 'desc', text: directions.desc },
                ]}
              />
            )}
          </PanelSection>
        )}

        {filterFields.length > 0 && (
          <PanelSection title="Filter" id={`${id}-filter`}>
            {filterFields.map((column) => (
              <div key={column.id} className="flex flex-col gap-ds-02">
                <Label htmlFor={`${id}-${column.id}`}>{getColumnLabel(column)}</Label>
                <Input
                  id={`${id}-${column.id}`}
                  value={(column.getFilterValue() as string) ?? ''}
                  onChange={(e) => column.setFilterValue(e.target.value)}
                />
              </div>
            ))}
          </PanelSection>
        )}

        {hideableColumns.length > 0 && (
          <PanelSection title="Show" id={`${id}-show`}>
            <div className="flex flex-col">
              {hideableColumns.map((column) => (
                <label key={column.id} className="flex min-h-11 cursor-pointer items-center gap-ds-03 text-body-md text-surface-fg">
                  <Checkbox
                    size="sm"
                    checked={columnVisibility[column.id] !== false}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  />
                  {getColumnLabel(column)}
                </label>
              ))}
            </div>
          </PanelSection>
        )}

        {onExport && (
          <Button variant="soft" color="neutral" onClick={onExport} className="self-start">
            Export CSV
          </Button>
        )}

        {/* Stays in view while a long panel scrolls. */}
        <div className="sticky bottom-0 -mx-ds-05 flex gap-ds-03 border-t border-surface-border-subtle bg-surface-overlay px-ds-05 py-ds-04">
          {isChanged && (
            <Button
              variant="soft"
              color="neutral"
              onClick={() => {
                table.setSorting([])
                table.resetColumnFilters(true)
              }}
            >
              Clear
            </Button>
          )}
          <div className="flex-1">
            <Button fullWidth onClick={() => onOpenChange(false)}>
              {/* A server page knows only its own rows, so no number there. */}
              {onePage ? 'Show rows' : `Show ${rowCount(count)}`}
            </Button>
          </div>
        </div>
      </div>
    </BottomSheet>
  )
}

/**
 * What sits above a table on a phone: search, one button for sorting and
 * filters, and Select. Internal, not exported to consumers.
 */
export function DataTableMobileBar<TData>({
  globalFilter,
  globalFilterValue,
  onGlobalFilterChange,
  showColumns,
  columnVisibility,
  onExport,
  canSelect,
  selecting,
  onSelectingChange,
}: {
  globalFilter: boolean
  globalFilterValue: string
  onGlobalFilterChange: (value: string) => void
  /** Offer the list of columns, as the toolbar does on a wide screen */
  showColumns: boolean
  /** What the person chose. The table itself also hides what a phone has no room for */
  columnVisibility: VisibilityState
  onExport?: () => void
  /** Whether rows are picked for actions, which hides the boxes until asked for */
  canSelect: boolean
  selecting: boolean
  onSelectingChange: (selecting: boolean) => void
}) {
  const { mobile, table, sortable, filterable } = useDataTableContext<TData>()
  const [panelOpen, setPanelOpen] = React.useState(false)
  const onePage = !!table.options.manualPagination
  const filterCount = filterable ? table.getState().columnFilters.length : 0
  const parts = [sortable && 'sort', filterable && 'filter'].filter(Boolean).join(', ')
  const panelTitle = sortable && filterable ? 'Sort and filter' : sortable ? 'Sort' : filterable ? 'Filter' : 'View'
  const hasPanel = sortable || filterable || showColumns || !!onExport
  const buttonLabel = parts ? parts[0].toUpperCase() + parts.slice(1) : 'View'

  if (!globalFilter && !hasPanel && !canSelect) return null

  // The wide table shows the order in its headings. Here a line says it.
  const total = table.getCoreRowModel().rows.length
  const shown = table.getFilteredRowModel().rows.length
  const sorted = sortable ? table.getState().sorting[0] : undefined
  const sortedColumn = sorted && table.getColumn(sorted.id)
  const summary = [
    // The paging controls say it already.
    !table.options.getPaginationRowModel && !onePage && total > 0 && (shown === total ? rowCount(total) : `${shown} of ${rowCount(total)}`),
    sortedColumn && `sorted by ${getColumnLabel(sortedColumn)}`,
  ].filter(Boolean).join(', ')

  return (
    <div className="flex flex-col gap-ds-03 pb-ds-03">
      {(globalFilter || hasPanel) && (
        <div className="flex items-start gap-ds-03">
          {globalFilter && (
            <div className="min-w-0 flex-1">
              <SearchInput
                value={globalFilterValue}
                onChange={(e) => onGlobalFilterChange(e.target.value)}
                onClear={() => onGlobalFilterChange('')}
                placeholder="Search"
                aria-label="Search all columns"
              />
              <SearchResultsStatus query={globalFilterValue} rowCount={shown} onePage={onePage} />
            </div>
          )}
          {hasPanel && (
            <Button
              variant="soft"
              color="neutral"
              startIcon={<IconAdjustmentsHorizontal />}
              aria-haspopup="dialog"
              aria-expanded={panelOpen}
              onClick={() => setPanelOpen(true)}
            >
              {buttonLabel}
              {filterCount > 0 && (
                <>
                  <span aria-hidden="true"> ({filterCount})</span>
                  <span className="sr-only">, {filterCount} active</span>
                </>
              )}
            </Button>
          )}
        </div>
      )}
      {(canSelect || summary) && (
        <div className="flex min-h-ds-md items-center justify-between gap-ds-03 text-body-sm text-surface-fg-muted">
          {selecting && !mobile ? (
            // A table has this box in its header. As far in as the boxes of the rows, so they line up.
            <label className="flex min-h-11 cursor-pointer items-center gap-ds-03 ps-ds-04">
              <Checkbox
                checked={table.getIsAllPageRowsSelected()}
                indeterminate={table.getIsSomePageRowsSelected()}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              />
              {table.getPageCount() > 1 ? 'Select all on this page' : 'Select all'}
            </label>
          ) : (
            <span className="min-w-0 ps-ds-04 wrap-anywhere">{summary}</span>
          )}
          {canSelect && (
            <Button
              variant="soft"
              color="neutral"
              onClick={() => {
                if (selecting) table.resetRowSelection(true)
                onSelectingChange(!selecting)
              }}
            >
              {selecting ? 'Done' : 'Select'}
            </Button>
          )}
        </div>
      )}
      {hasPanel && (
        <SortFilterPanel
          table={table}
          open={panelOpen}
          onOpenChange={setPanelOpen}
          title={panelTitle}
          showColumns={showColumns}
          columnVisibility={columnVisibility}
          onExport={onExport}
          onePage={onePage}
        />
      )}
    </div>
  )
}
