'use client'

import {
  IconColumns3,
  IconDownload,
  IconSearch,
  IconTextResize,
} from '@tabler/icons-react'
import { type Column, type Table } from '@tanstack/react-table'
import * as React from 'react'

import { Button } from './button'
import { isDataColumn, SearchResultsStatus } from './data-table-context'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Icon } from './icon'
import { cn } from './lib/utils'

export type Density = 'compact' | 'standard' | 'comfortable'

const densityLabels: Record<Density, string> = {
  compact: 'Compact',
  standard: 'Standard',
  comfortable: 'Comfortable',
}

const densityCycle: Record<Density, Density> = {
  compact: 'standard',
  standard: 'comfortable',
  comfortable: 'compact',
}

export interface DataTableToolbarProps<TData> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  table: Table<TData>
  globalFilter?: boolean
  globalFilterValue: string
  onGlobalFilterChange: (value: string) => void
  density: Density
  onDensityChange: (density: Density) => void
  /** Show the Export CSV button. @default true */
  enableExport?: boolean
  /**
   * Override the default CSV export. When provided, clicking Export calls this
   * instead of the built-in client-side CSV logic. Receives the currently visible
   * filtered rows so you can trigger a server fetch or apply custom formatting.
   *
   * Same signature as `DataTable`'s `onExport`, so the prop can be forwarded
   * straight through.
   */
  onExport?: (visibleRows: TData[]) => void
}

const toolbarIconClass = 'text-surface-fg-subtle'

function exportToCsv<TData>(table: Table<TData>, isExported: (column: Column<TData, unknown>) => boolean) {
  const columns = table.getAllLeafColumns().filter((col) => isDataColumn(col.id) && isExported(col))
  const headers = columns.map((col) => {
      const header = col.columnDef.header
      return typeof header === 'string' ? header : col.id
    })

  const rows = table.getFilteredRowModel().rows.map((row) =>
    columns.map((col) => {
        const value = row.getValue(col.id)
        const str = String(value ?? '')
        // Escape CSV: wrap in quotes if it contains comma, quote, or newline
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`
        }
        return str
      }),
  )

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join(
    '\n',
  )

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'table-export.csv'
  link.click()
  URL.revokeObjectURL(url)
}

/** Runs the caller's export, or downloads the filtered rows as CSV */
export function runTableExport<TData>(
  table: Table<TData>,
  onExport?: (visibleRows: TData[]) => void,
  isExported = (column: Column<TData, unknown>) => column.getIsVisible(),
) {
  if (onExport) onExport(table.getFilteredRowModel().rows.map((row) => row.original))
  else exportToCsv(table, isExported)
}

export function DataTableToolbar<TData>({
  table,
  globalFilter = false,
  globalFilterValue,
  onGlobalFilterChange,
  density,
  onDensityChange,
  enableExport = true,
  onExport,
  className,
  ...props
}: DataTableToolbarProps<TData>) {
  const toggleableColumns = table
    .getAllColumns()
    .filter((col) => col.getCanHide() && col.id !== '_select')

  return (
    // Search and buttons share one line while both fit, then the buttons move to
    // a second line, and wrap themselves in a container narrower than the three.
    <div className={cn('flex flex-wrap items-center gap-ds-03 pb-ds-04', className)} {...props}>
      {/* Global search */}
      {globalFilter && (
        // max-w-full lets it shrink below the field's natural width once alone
        // on its line.
        <div className="flex max-w-full flex-1 items-center gap-ds-02">
          <Icon icon={IconSearch} size="sm" className={toolbarIconClass} />
          <input
            type="text"
            value={globalFilterValue}
            onChange={(e) => onGlobalFilterChange(e.target.value)}
            placeholder="Search all columns..."
            aria-label="Search all columns"
            className={cn(
              'min-w-0 flex-1 bg-transparent text-body-md',
              'text-surface-fg placeholder:text-surface-fg-subtle',
              'outline-hidden rounded-control',
              // Input's focus treatment; invisible at rest (no border, no fill).
              'focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2',
              'h-ds-sm',
            )}
          />
          <SearchResultsStatus
            query={globalFilterValue}
            rowCount={table.getFilteredRowModel().rows.length}
            onePage={table.options.manualPagination}
          />
        </div>
      )}

      <div
        className={cn(
          'flex flex-wrap items-center gap-ds-03',
          // Under the search field the buttons share its left edge. On one line
          // the field takes all free space, so they still sit at the right.
          !globalFilter && 'ml-auto justify-end',
        )}
      >
        {/* Column visibility dropdown */}
        {toggleableColumns.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                color="neutral"
                size="sm"
                aria-label="Columns: toggle column visibility"
              >
                <Icon icon={IconColumns3} size="sm" className={toolbarIconClass} />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {toggleableColumns.map((column) => {
                const headerDef = column.columnDef.header
                const label =
                  typeof headerDef === 'string' ? headerDef : column.id
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {label}
                  </DropdownMenuCheckboxItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Density toggle */}
        <Button
          variant="outline"
          color="neutral"
          size="sm"
          onClick={() => onDensityChange(densityCycle[density])}
          aria-label={`Table density: ${densityLabels[density]}. Click to change.`}
          title={`Density: ${densityLabels[density]}`}
        >
          <Icon icon={IconTextResize} size="sm" className={toolbarIconClass} />
          {densityLabels[density]}
        </Button>

        {/* CSV Export */}
        {enableExport && (
          <Button
            variant="outline"
            color="neutral"
            size="sm"
            onClick={() => runTableExport(table, onExport)}
            aria-label="Export table as CSV"
          >
            <Icon icon={IconDownload} size="sm" className={toolbarIconClass} />
            Export
          </Button>
        )}
      </div>
    </div>
  )
}
DataTableToolbar.displayName = 'DataTableToolbar'
