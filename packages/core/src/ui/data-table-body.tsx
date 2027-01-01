'use client'

import { flexRender,type Row } from '@tanstack/react-table'
import { type VirtualItem } from '@tanstack/react-virtual'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  getColumnMetaClasses,
  getPinnedCellStyle,
  getRowNameIds,
  INTERACTIVE_SELECTOR,
  isColumnEditable,
  isDataColumn,
  useDataTableContext,
} from './data-table-context'
import { getMobileCellClass, MobileCell, MobileRowDetails } from './data-table-mobile'
import { isComposing } from './lib/is-composing'
import { springs } from './lib/motion'
import { cn } from './lib/utils'
import { Skeleton } from './skeleton'
import { TableBody, TableCell, TableRow } from './table'

// ── CellEditInput ───────────────────────────────────────────────

/**
 * Inline edit input rendered inside a table cell.
 * Auto-focuses, saves on Enter/blur, cancels on Escape.
 */
function CellEditInput({
  initialValue,
  onSave,
  onCancel,
}: {
  initialValue: string
  onSave: (value: string) => void
  onCancel: () => void
}) {
  const [value, setValue] = useState(initialValue)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const handleSave = useCallback(() => {
    onSave(value)
  }, [onSave, value])

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleSave}
      onKeyDown={(e) => {
        if (isComposing(e)) return
        if (e.key === 'Enter') {
          e.preventDefault()
          handleSave()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          onCancel()
        }
      }}
      className={cn(
        'h-ds-xs-plus w-full rounded-control',
        'border border-accent-7 bg-surface-panel-hover',
        'px-ds-02 text-body-sm',
        'text-surface-fg placeholder:text-surface-fg-subtle',
        'outline-hidden focus:border-accent-7',
      )}
      aria-label="Edit cell value"
    />
  )
}

// ── DataRow ─────────────────────────────────────────────────────

/** Render a single data row (shared between virtual and non-virtual paths) */
function DataTableRow<TData>({ row }: { row: Row<TData> }) {
  const {
    table,
    columnPinningState,
    editable,
    editingCell,
    setEditingCell,
    onCellEdit,
    onRowClick: onRowClickProp,
    rowClassName,
    selectable,
    rowNamePrefix,
    mobile,
  } = useDataTableContext<TData>()
  // With `mobileView="open"` a tap opens the row in place, and the row holds a button for `onRowClick`.
  const opensInPlace = mobile?.mode === 'open'
  const canOpen = !!mobile?.canOpen
  // After Select a tap picks the row. The checkbox does the same for the keyboard.
  const selecting = !!mobile?.selecting
  const canSelect = selecting && row.getCanSelect()
  const onRowClick = useMemo(() => {
    if (selecting) return canSelect ? () => row.toggleSelected() : undefined
    if (opensInPlace) return canOpen ? () => row.toggleExpanded() : undefined
    return onRowClickProp
  }, [selecting, canSelect, opensInPlace, canOpen, row, onRowClickProp])
  const isTabStop = !!onRowClick && !opensInPlace && !selecting

  const handleRowClick = useCallback(
    (e: React.MouseEvent<HTMLTableRowElement>) => {
      if (!onRowClick) return
      const target = e.target as HTMLElement
      if (target.closest(INTERACTIVE_SELECTOR)) return
      onRowClick(row.original)
    },
    [onRowClick, row.original],
  )

  // Keyboard twin of handleRowClick: Enter or Space on the focused row
  // activates it once (held-key repeats ignored). Keys typed in an inner
  // control (checkbox, button, link, cell editor) bubble up here too; those
  // belong to the control, so they are skipped with the same selector.
  const handleRowKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTableRowElement>) => {
      if (!onRowClick) return
      if (e.key !== 'Enter' && e.key !== ' ') return
      const target = e.target as HTMLElement
      if (target !== e.currentTarget && target.closest(INTERACTIVE_SELECTOR)) return
      // Space would otherwise scroll the page.
      e.preventDefault()
      if (e.repeat) return
      onRowClick(row.original)
    },
    [onRowClick, row.original],
  )

  const visibleCells = row.getVisibleCells()
  // The row's name: it names the checkbox and the buttons (see getRowNameIds) and takes the selected mark.
  const nameCellId = (
    visibleCells.find((cell) => mobile?.slots.get(cell.column.id) === 'title') ??
    visibleCells.find((cell) => isDataColumn(cell.column.id))
  )?.id

  return (
    <TableRow
      data-state={row.getIsSelected() && 'selected'}
      className={cn(
        onRowClick && 'cursor-pointer',
        // The ticked checkbox is the tick already, wherever its column is.
        selectable && '[--selected-end:var(--selected-end-boxed,none)]',
        // Same row-level ring TableRowLink draws (TableRow's has-[row-link] rule).
        onRowClick &&
          'focus-visible:outline-2 focus-visible:outline-accent-9 focus-visible:-outline-offset-2',
        // An opened row and its details are one block, so no line between them.
        mobile && row.getIsExpanded() && 'border-b-0',
        rowClassName?.(row.original),
      )}
      onClick={onRowClick ? handleRowClick : undefined}
      tabIndex={isTabStop ? 0 : undefined}
      onKeyDown={isTabStop ? handleRowKeyDown : undefined}
    >
      {visibleCells.map((cell) => {
        // `cell.column` is what makes the offset cumulative — without it every
        // pinned column resolves to the same edge and they stack.
        const pinned = getPinnedCellStyle(
          cell.column.id,
          columnPinningState,
          cell.column,
        )
        const isEditing =
          editingCell?.rowIndex === row.index &&
          editingCell?.columnId === cell.column.id

        return (
          <TableCell
            key={cell.id}
            id={
              (selectable || mobile) && cell.id === nameCellId
                ? getRowNameIds(rowNamePrefix, row.index).cellId
                : undefined
            }
            data-row-name={cell.id === nameCellId || undefined}
            className={cn(
              pinned.className,
              getMobileCellClass(mobile, cell.column.id),
              getColumnMetaClasses(
                cell.column.columnDef.meta as Record<string, unknown>, !!mobile,
              ),
            )}
            style={pinned.style}
            data-pinned={pinned['data-pinned']}
            onDoubleClick={() => {
              if (!mobile && isColumnEditable(cell.column.id, editable, table)) {
                setEditingCell({
                  rowIndex: row.index,
                  columnId: cell.column.id,
                })
              }
            }}
          >
            {isEditing ? (
              <CellEditInput
                initialValue={String(cell.getValue() ?? '')}
                onSave={(value) => {
                  onCellEdit?.(row.index, cell.column.id, value)
                  setEditingCell(null)
                }}
                onCancel={() => setEditingCell(null)}
              />
            ) : mobile && isDataColumn(cell.column.id) ? (
              <MobileCell mobile={mobile} columnId={cell.column.id} align={cell.column.columnDef.meta?.align}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </MobileCell>
            ) : (
              flexRender(cell.column.columnDef.cell, cell.getContext())
            )}
            {/* A pinned cell covers the ring of the row, so it draws its own part. */}
            {mobile && isTabStop && pinned['data-pinned'] && (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 hidden border-y-2 border-accent-9 group-focus-visible/row:block',
                  cell === visibleCells[0] && 'border-s-2',
                )}
              />
            )}
          </TableCell>
        )
      })}
    </TableRow>
  )
}

/** As wide as the screen, and in place while the table slides under it. */
const SCREEN_WIDE = 'sticky start-0 w-[100cqi]'

// ── ExpandedRow ─────────────────────────────────────────────────

/** Render expanded content row below the data row */
function DataTableExpandedRow<TData>({ row }: { row: Row<TData> }) {
  const { allColumns, expandable, renderExpanded, virtualRows, mobile } =
    useDataTableContext<TData>()
  // Self-guarded (StatFlash pattern) — reveal collapses to an instant swap
  // without relying on a consumer MotionProvider.
  const prefersReduced = useReducedMotion()

  const opened = mobile?.mode === 'open' && mobile.canOpen ? mobile : undefined
  if (!opened && (!expandable || !renderExpanded)) return null

  const expanded = row.getIsExpanded()
  const content = opened ? (
    <>
      <MobileRowDetails row={row} mobile={opened} />
      {expandable && renderExpanded && <div className="pt-ds-04">{renderExpanded(row.original)}</div>}
    </>
  ) : (
    renderExpanded?.(row.original)
  )

  const colSpan = mobile ? row.getVisibleCells().length : allColumns.length
  const cellClass = mobile ? 'first:pl-0 last:pr-0' : 'bg-surface-sunken'
  const phonePadding = 'px-ds-04 pt-ds-01 pb-ds-05'
  const frameClass = mobile && SCREEN_WIDE

  // In virtual mode the reveal is instant: the row group's height is watched by
  // the virtualizer's ResizeObserver, and an animating height would fire a
  // resize on every frame of the spring.
  if (virtualRows) {
    if (!expanded) return null
    return (
      <TableRow>
        <TableCell colSpan={colSpan} className={cn(cellClass, mobile ? 'py-0' : 'p-ds-05')}>
          {mobile ? <div className={cn(frameClass, phonePadding)}>{content}</div> : content}
        </TableCell>
      </TableRow>
    )
  }

  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <TableRow>
          <TableCell
            colSpan={colSpan}
            // A recess, not a raised layer — surface-panel would vanish on a
            // card. Padding moves to the inner div so the collapsed state has
            // zero height.
            className={cn(cellClass, 'p-0')}
          >
            <motion.div
              className={cn('overflow-hidden', frameClass)}
              initial={prefersReduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
              transition={
                prefersReduced ? { duration: 0 } : { ...springs.smooth }
              }
            >
              <div className={mobile ? phonePadding : 'p-ds-05'}>{content}</div>
            </motion.div>
          </TableCell>
        </TableRow>
      )}
    </AnimatePresence>
  )
}

// ── SkeletonRows ────────────────────────────────────────────────

function DataTableSkeletonRows({
  rowCount,
}: {
  rowCount: number
}) {
  const { allColumns: everyColumn, table, mobile } = useDataTableContext()
  const allColumns: { id?: string; header?: unknown }[] = mobile ? table.getVisibleLeafColumns().map(({ id }) => ({ id })) : everyColumn
  const visibleColumnCount = allColumns.length
  const skeletonWidths = ['w-3/4', 'w-1/2', 'w-2/3', 'w-full']

  return (
    <TableBody>
      {Array.from({ length: rowCount }, (_, rowIdx) => (
        <TableRow key={`skeleton-${rowIdx}`}>
          {Array.from({ length: visibleColumnCount }, (_, colIdx) => {
            const colId = allColumns[colIdx]?.id ?? allColumns[colIdx]?.header
            const isSelect = colId === '_select'
            return (
              <TableCell key={`skeleton-${rowIdx}-${colIdx}`}>
                {isSelect ? (
                  <Skeleton
                    variant="text"
                    className="h-4 w-4"
                    animation="pulse"
                  />
                ) : (
                  <Skeleton
                    variant="text"
                    className={cn(
                      'h-4',
                      skeletonWidths[colIdx % skeletonWidths.length],
                    )}
                    animation="pulse"
                  />
                )}
              </TableCell>
            )
          })}
        </TableRow>
      ))}
    </TableBody>
  )
}

// ── DataTableBody (orchestrates all body rendering) ─────────────

export function DataTableBody<TData>({
  loading,
  skeletonRowCount,
  noResultsText,
  emptyState,
  virtualItems,
  totalVirtualSize,
  measureRow,
}: {
  loading?: boolean
  skeletonRowCount: number
  noResultsText?: string
  emptyState?: React.ReactNode
  virtualItems?: VirtualItem[]
  totalVirtualSize?: number
  /** `virtualizer.measureElement` — attached to each virtual row group */
  measureRow?: (node: Element | null) => void
}) {
  const { table, allColumns, virtualRows, mobile } = useDataTableContext<TData>()
  const rows = table.getRowModel().rows

  // Loading state: show skeleton rows
  if (loading) {
    return <DataTableSkeletonRows rowCount={skeletonRowCount} />
  }

  if (!rows.length) {
    return (
      <TableBody>
        <TableRow>
          <TableCell
            colSpan={allColumns.length}
            className={cn(
              'py-ds-07 text-center',
              !emptyState && 'text-surface-fg-subtle',
              mobile && 'first:pl-0 last:pr-0',
            )}
          >
            {mobile ? (
              <div className={cn(SCREEN_WIDE, 'px-ds-04')}>{emptyState || noResultsText || 'No results.'}</div>
            ) : (
              emptyState || noResultsText || 'No results.'
            )}
          </TableCell>
        </TableRow>
      </TableBody>
    )
  }

  if (virtualRows && virtualItems) {
    // Each windowed row gets its OWN <tbody> (valid HTML — a table may hold any
    // number of row groups) carrying `data-index` + the virtualizer's
    // `measureElement` ref. That group is what gets measured, so a row's height
    // INCLUDES its expanded detail row and `getTotalSize()` stays truthful.
    //
    // Rows stay in normal table flow; the window is positioned by spacer row
    // groups above and below instead of absolute offsets. Two consequences worth
    // knowing: an expanded panel can never paint on top of the next row (flow
    // layout forbids it), and column widths keep tracking <thead> because the
    // cells are still real table cells.
    const firstItem = virtualItems[0]
    const lastItem = virtualItems[virtualItems.length - 1]
    const padTop = firstItem ? firstItem.start : 0
    const padBottom = lastItem ? Math.max(0, (totalVirtualSize ?? 0) - lastItem.end) : 0
    const spacerCell = (height: number) => (
      <tbody aria-hidden="true">
        <tr>
          <td colSpan={allColumns.length} style={{ height, padding: 0, border: 0 }} />
        </tr>
      </tbody>
    )

    return (
      <>
        {padTop > 0 && spacerCell(padTop)}
        {virtualItems.map((virtualRow) => {
          const row = rows[virtualRow.index]
          const isLastRow = virtualRow.index === rows.length - 1
          return (
            <tbody
              key={row.id}
              ref={measureRow}
              data-index={virtualRow.index}
              className={cn(isLastRow && '[&_tr:last-child]:border-0')}
            >
              <DataTableRow row={row} />
              <DataTableExpandedRow row={row} />
            </tbody>
          )
        })}
        {padBottom > 0 && spacerCell(padBottom)}
      </>
    )
  }

  // Standard (non-virtual) rendering
  return (
    <TableBody>
      {rows.map((row) => (
        <React.Fragment key={row.id}>
          <DataTableRow row={row} />
          <DataTableExpandedRow row={row} />
        </React.Fragment>
      ))}
    </TableBody>
  )
}
