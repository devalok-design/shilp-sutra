'use client'

import {
  IconArrowDown,
  IconArrowsSort,
  IconArrowUp,
} from '@tabler/icons-react'
import { flexRender } from '@tanstack/react-table'
import { AnimatePresence,motion } from 'framer-motion'
import React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import {
  getColumnMetaClasses,
  getPinnedCellStyle,
  useDataTableContext,
  usePinnedOffsets,
} from './data-table-context'
import { getMobileCellClass } from './data-table-mobile'
import { Icon } from './icon'
import { springs } from './lib/motion'
import { cn } from './lib/utils'
import { TableHead, TableHeader, TableRow } from './table'

/**
 * Renders the `<TableHeader>` block including sortable column headers
 * and optional per-column filter inputs. Internal — not exported to consumers.
 */
function DataTableHeaderImpl({ stickyHeader }: { stickyHeader?: boolean }) {
  const { table, sortable, filterable: hasFilters, filterableColumns, columnPinningState, mobile } =
    useDataTableContext()
  // On a phone the filters are in the panel.
  const filterable = hasFilters && !mobile
  const headerRef = React.useRef<HTMLTableSectionElement>(null)
  usePinnedOffsets(headerRef, table, columnPinningState)

  return (
    <TableHeader
      ref={headerRef}
      className={cn(
        // surface-panel, not base — the table lives on a card; a base-colored
        // sticky bar would read as a grey stripe over the white surface.
        // Pinned cells are on the same layer and come later, so the rows are kept together below it.
        stickyHeader && 'sticky top-0 z-raised bg-surface-panel [&~*]:isolate',
      )}
    >
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const canSort = sortable && header.column.getCanSort()
            const sorted = header.column.getIsSorted()
            // `header.column` is what makes the offset cumulative — without it
            // every pinned column resolves to the same edge and they stack.
            const pinned = getPinnedCellStyle(
              header.column.id,
              columnPinningState,
              header.column,
            )

            return (
              <MotionPreference key={header.id}>
                <TableHead
                  // Spread, so a plain heading keeps TableHead's own scope="col".
                  {...(header.colSpan > 1 && {
                    colSpan: header.colSpan,
                    scope: 'colgroup',
                  })}
                  className={cn(
                    pinned.className,
                    getMobileCellClass(mobile, header.column.id),
                    getColumnMetaClasses(
                      header.column.columnDef.meta as Record<string, unknown>, !!mobile,
                    ),
                  )}
                  style={pinned.style}
                  data-pinned={pinned['data-pinned']}
                  aria-sort={
                    canSort
                      ? sorted === 'asc'
                        ? 'ascending'
                        : sorted === 'desc'
                          ? 'descending'
                          : 'none'
                      : undefined
                  }
                >
                  {header.isPlaceholder ? null : canSort ? (
                    <button
                      type="button"
                      className={cn(
                        'flex items-center gap-ds-01 font-medium',
                        'cursor-pointer select-none',
                        !mobile ? '-ml-ds-01' : header.column.columnDef.meta?.align === 'right' ? '-me-ds-01 ms-auto' : '-ms-ds-01',
                        'rounded-control-inner px-ds-01 py-ds-01',
                        'hover:bg-surface-panel-hover transition-colors',
                        mobile && 'min-h-ds-sm',
                      )}
                      onClick={header.column.getToggleSortingHandler()}
                      aria-label={`Sort by ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      <AnimatePresence mode="wait" initial={false}>
                        {sorted === 'asc' ? (
                          <motion.span
                            key="asc"
                            initial={{ opacity: 0, rotate: 90 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: -90 }}
                            transition={springs.snappy}
                            className="inline-flex"
                          >
                            <Icon
                              icon={IconArrowUp}
                              size="sm"
                              className="text-surface-fg-muted"
                            />
                          </motion.span>
                        ) : sorted === 'desc' ? (
                          <motion.span
                            key="desc"
                            initial={{ opacity: 0, rotate: -90 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 90 }}
                            transition={springs.snappy}
                            className="inline-flex"
                          >
                            <Icon
                              icon={IconArrowDown}
                              size="sm"
                              className="text-surface-fg-muted"
                            />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="unsorted"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={springs.snappy}
                            className="inline-flex"
                          >
                            <Icon
                              icon={IconArrowsSort}
                              size="sm"
                              className="text-surface-fg-subtle"
                            />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  ) : (
                    flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )
                  )}
                </TableHead>
              </MotionPreference>
            )
          })}
        </TableRow>
      ))}

      {/* Column filter row: one, under the row that has a cell per column */}
      {filterable &&
        table.getHeaderGroups().slice(-1).map((headerGroup) => (
          <TableRow key={`${headerGroup.id}-filters`}>
            {headerGroup.headers.map((header) => {
              // When filterableColumns is set, only render inputs for listed IDs.
              // Falls back to the existing enableColumnFilter: false column-level opt-out.
              const isFiltered = filterableColumns
                ? filterableColumns.includes(header.column.id)
                : header.column.columnDef.enableColumnFilter !== false
              const pinned = getPinnedCellStyle(
                header.column.id,
                columnPinningState,
                header.column,
              )
              return (
                <TableHead
                  key={`${header.id}-filter`}
                  className={cn(
                    'py-ds-01',
                    pinned.className,
                    getColumnMetaClasses(
                      header.column.columnDef.meta as Record<string, unknown>, !!mobile,
                    ),
                  )}
                  style={pinned.style}
                  data-pinned={pinned['data-pinned']}
                >
                  {header.isPlaceholder || !isFiltered ? null : (
                    <input
                      type="text"
                      value={
                        (header.column.getFilterValue() as string) ?? ''
                      }
                      onChange={(e) =>
                        header.column.setFilterValue(e.target.value)
                      }
                      placeholder={`Filter ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : ''}...`}
                      aria-label={`Filter ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
                      className={cn(
                        'h-ds-xs-plus w-full rounded-control',
                        'border border-card-strong bg-surface-panel-hover',
                        'px-ds-02 text-body-sm',
                        'text-surface-fg placeholder:text-surface-fg-subtle',
                        'outline-hidden focus:border-accent-7',
                      )}
                    />
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        ))}
    </TableHeader>
  )
}

export { DataTableHeaderImpl as DataTableHeader }
