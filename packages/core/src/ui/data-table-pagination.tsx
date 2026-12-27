'use client'

import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { type Table } from '@tanstack/react-table'
import React from 'react'

import { Icon } from './icon'
import { cn } from './lib/utils'

/**
 * Pagination controls: page size selector, prev/next buttons, page info.
 * Internal — not exported to consumers.
 */
export function DataTablePagination<TData>({
  table,
  totalRowCount,
  useServerPagination,
  pageSizeOptions,
}: {
  table: Table<TData>
  totalRowCount: number
  useServerPagination: boolean
  pageSizeOptions?: number[]
}) {
  // Next is disabled on the last page and Previous on the first. A focused
  // button that becomes disabled hands focus to <body>, so move it to the page
  // number instead. That text also says where the person has landed.
  const pageInfoRef = React.useRef<HTMLSpanElement>(null)
  const pressedRef = React.useRef<HTMLButtonElement | null>(null)
  React.useEffect(() => {
    const pressed = pressedRef.current
    pressedRef.current = null
    if (!pressed?.disabled) return
    // Not when the app has moved focus itself, for example from onPageChange.
    const active = pressed.ownerDocument.activeElement
    if (!active || active === pressed || active === pressed.ownerDocument.body) pageInfoRef.current?.focus()
  })
  const rememberPressed = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget
    if (button.ownerDocument.activeElement === button) pressedRef.current = button
  }

  return (
    <div className="flex items-center justify-between px-ds-03 py-ds-04 border-t border-surface-border">
      <span className="text-body-sm text-surface-fg-muted">
        {totalRowCount} total rows
      </span>
      <div className="flex items-center gap-ds-03">
        {/* Page size selector */}
        {!useServerPagination && (
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => {
              table.setPageSize(Number(e.target.value))
            }}
            aria-label="Rows per page"
            className={cn(
              'h-ds-sm rounded-control',
              'border border-card-strong bg-surface-panel-hover',
              'px-ds-03 text-body-sm',
              'text-surface-fg',
            )}
          >
            {(pageSizeOptions ?? [10, 20, 50, 100]).map((size) => (
              <option key={size} value={size}>
                {size} rows
              </option>
            ))}
          </select>
        )}

        {/* Previous page button */}
        <button
          type="button"
          disabled={!table.getCanPreviousPage()}
          onClick={(e) => {
            rememberPressed(e)
            table.previousPage()
          }}
          aria-label="Previous page"
          className={cn(
            'h-ds-sm w-ds-sm flex items-center justify-center',
            'rounded-control border border-surface-border-interactive',
            'enabled:hover:bg-surface-panel-hover',
            'disabled:opacity-action-disabled disabled:cursor-not-allowed',
            'transition-colors',
          )}
        >
          <Icon icon={IconChevronLeft} size="sm" />
        </button>

        {/* Page info — focus lands here at the first and last page (see above) */}
        <span
          ref={pageInfoRef}
          tabIndex={-1}
          className={cn(
            'text-body-sm text-surface-fg-muted',
            'rounded-control-inner focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2',
          )}
        >
          Page {table.getState().pagination.pageIndex + 1} of{' '}
          {table.getPageCount()}
        </span>

        {/* Next page button */}
        <button
          type="button"
          disabled={!table.getCanNextPage()}
          onClick={(e) => {
            rememberPressed(e)
            table.nextPage()
          }}
          aria-label="Next page"
          className={cn(
            'h-ds-sm w-ds-sm flex items-center justify-center',
            'rounded-control border border-surface-border-interactive',
            'enabled:hover:bg-surface-panel-hover',
            'disabled:opacity-action-disabled disabled:cursor-not-allowed',
            'transition-colors',
          )}
        >
          <Icon icon={IconChevronRight} size="sm" />
        </button>
      </div>
    </div>
  )
}
