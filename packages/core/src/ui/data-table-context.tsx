'use client'

import { type Column, type ColumnPinningState, type Table } from '@tanstack/react-table'
import React from 'react'

import type { MobileTable } from './data-table-mobile'
import { cn } from './lib/utils'

// ── Shared types ────────────────────────────────────────────────

/** Editing state: which cell is currently in edit mode */
export type EditingCell = { rowIndex: number; columnId: string } | null

// ── Utility functions ───────────────────────────────────────────

/** `isPhoneForm`: the form itself decides which columns show, so `hideBelow` is left out */
export function getColumnMetaClasses(meta?: Record<string, unknown>, isPhoneForm = false): string {
  if (!meta) return ''
  const classes: string[] = []
  if (meta.align === 'right') classes.push('text-right tabular-nums')
  if (meta.align === 'center') classes.push('text-center')
  if (isPhoneForm) return classes.join(' ')
  if (meta.hideBelow === 'sm') classes.push('hidden sm:table-cell')
  if (meta.hideBelow === 'md') classes.push('hidden md:table-cell')
  if (meta.hideBelow === 'lg') classes.push('hidden lg:table-cell')
  return classes.join(' ')
}

/** Interactive element selectors for row click filtering */
export const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, [role="checkbox"]'

// ── Context ─────────────────────────────────────────────────────

/** What the table becomes below the `sm` breakpoint */
export type MobileView = 'card' | 'choose' | 'list' | 'open' | 'slide' | 'table'

export interface DataTableContextValue<TData = unknown> {
  table: Table<TData>
  /** All assembled columns (including _select, _expand) */
  allColumns: { id?: string; header?: unknown }[]
  /** Column pinning state for sticky positioning */
  columnPinningState: ColumnPinningState
  /** Whether sorting is enabled */
  sortable: boolean
  /** Whether per-column filters are enabled */
  filterable: boolean
  /** When set, only these column IDs get filter inputs (subset of filterable columns) */
  filterableColumns?: string[]
  /** Whether inline editing is enabled */
  editable: boolean
  /** Whether row expansion is enabled */
  expandable: boolean
  /** Whether virtual rows are enabled */
  virtualRows: boolean
  /** Whether row selection is enabled */
  selectable: boolean
  /** Unique per table: prefix for the ids that name the row checkboxes */
  rowNamePrefix: string
  /** Mobile view mode */
  mobileView: MobileView
  /** Set while the table shows one of its phone forms */
  mobile?: MobileTable
  /** Current editing cell */
  editingCell: EditingCell
  /** Set editing cell */
  setEditingCell: (cell: EditingCell) => void
  /** Callback when a cell value is edited */
  onCellEdit?: (rowIndex: number, columnId: string, value: unknown) => void
  /** Render function for expanded row content */
  renderExpanded?: (row: TData) => React.ReactNode
  /** Row click handler */
  onRowClick?: (row: TData) => void
  /** Return a className for a given row — applied to the tr in table and card layouts */
  rowClassName?: (row: TData) => string | undefined
}

const DataTableContext = React.createContext<DataTableContextValue | null>(null)

export function DataTableProvider<TData>({
  children,
  value,
}: {
  children: React.ReactNode
  value: DataTableContextValue<TData>
}) {
  return (
    <DataTableContext.Provider value={value as DataTableContextValue}>
      {children}
    </DataTableContext.Provider>
  )
}

export function useDataTableContext<TData = unknown>() {
  const ctx = React.useContext(DataTableContext)
  if (!ctx) throw new Error('useDataTableContext must be used within DataTableProvider')
  return ctx as DataTableContextValue<TData>
}

// ── Shared helpers ──────────────────────────────────────────────

/**
 * The distance of a pinned cell from its edge. TanStack adds up declared widths
 * (150px for a column without one), but the browser sizes the columns to their
 * content. `usePinnedOffsets` measures the real ones; the declared sum is what
 * the server renders and what shows until then.
 */
function pinnedOffset(side: 'left' | 'right', index: number, declared = 0) {
  return declared === 0 ? 0 : `var(--pinned-${side}-${index}, ${declared}px)`
}

/**
 * Measures the pinned header cells and gives every pinned cell its real offset,
 * as CSS variables on the `<table>`. Needed only when a side has two or more.
 */
export function usePinnedOffsets<TData>(
  headerRef: React.RefObject<HTMLTableSectionElement | null>,
  table: Table<TData>,
  { left = [], right = [] }: ColumnPinningState,
) {
  const leftColumns = table.getLeftVisibleLeafColumns()
  const rightColumns = table.getRightVisibleLeafColumns()
  const leftKey = leftColumns.map((c) => left.indexOf(c.id)).join()
  const rightKey = rightColumns.map((c) => right.indexOf(c.id)).join()
  // Another column in the same position has another header cell to measure.
  const columnIds = [...leftColumns, ...rightColumns].map((c) => c.id).join()
  // The row with one cell per column: above it are group headings, below it filters.
  const leafRow = table.getHeaderGroups().length

  React.useEffect(() => {
    const header = headerRef.current
    const tableElement = header?.closest('table')
    if (!header || !tableElement || typeof ResizeObserver === 'undefined') return

    // From the edge inwards: the outermost cell first.
    const sides = [
      { side: 'left', indexes: leftKey.split(','), cells: cellsOf('left') },
      { side: 'right', indexes: rightKey.split(',').reverse(), cells: cellsOf('right').reverse() },
    ].filter(({ cells }) => cells.length > 1)
    if (sides.length === 0) return

    function cellsOf(side: string) {
      return [...header!.querySelectorAll<HTMLElement>(`:scope > tr:nth-child(${leafRow}) > [data-pinned=${side}]`)]
    }

    const widths = new Map<Element, number>()
    const names = new Set<string>()
    const observer = new ResizeObserver((entries) => {
      // The border box, not `getBoundingClientRect`: a dialog that scales in
      // would give widths that are too small.
      for (const entry of entries) widths.set(entry.target, entry.borderBoxSize[0]?.inlineSize ?? 0)
      for (const { side, indexes, cells } of sides) {
        let offset = 0
        cells.forEach((cell, i) => {
          const name = `--pinned-${side}-${indexes[i]}`
          tableElement.style.setProperty(name, `${offset}px`)
          names.add(name)
          offset += widths.get(cell) ?? 0
        })
      }
    })
    for (const { cells } of sides) for (const cell of cells) observer.observe(cell, { box: 'border-box' })
    return () => {
      observer.disconnect()
      for (const name of names) tableElement.style.removeProperty(name)
    }
  }, [headerRef, leftKey, rightKey, columnIds, leafRow])
}

// The line beside a pinned column. Not a border: with collapsed borders the table
// draws those, so the line would scroll away while the cell stays.
const SEAM = 'after:pointer-events-none after:absolute after:inset-y-0 after:w-px after:bg-surface-border'

/**
 * Compute sticky positioning styles for pinned columns.
 *
 * `column` is optional so existing callers keep working, but WITHOUT it every
 * pinned column resolves to the same edge. Pass it.
 *
 * Three things were wrong here and all three had the same root: the function
 * knew a column's *identity* but nothing about its *geometry*.
 *
 * - The offset was hardcoded to 0, so two left-pinned columns stacked on top of
 *   each other. `leftIndex` was computed and then thrown away. TanStack knows
 *   the sum of the declared widths, `getStart('left')` / `getAfter('right')`;
 *   `usePinnedOffsets` replaces it with the measured one.
 * - The cell painted `bg-surface-panel` unconditionally, which is right for
 *   occluding scrolled content underneath and wrong for everything else: a
 *   striped row's showed a white notch. It now keeps an opaque base and repeats
 *   the row's stripe and hover on top. A selected row has no fill, only an edge.
 * - There was no edge, so a pinned column was invisible unscrolled and had
 *   content slide under it with no seam when scrolled. The last left-pinned and
 *   first right-pinned column now carry a hairline on the boundary.
 */
export function getPinnedCellStyle(
  columnId: string,
  columnPinningState: ColumnPinningState,
  column?: { getStart: (p?: 'left') => number; getAfter: (p?: 'right') => number },
) {
  const { left = [], right = [] } = columnPinningState
  const leftIndex = left.indexOf(columnId)
  const rightIndex = right.indexOf(columnId)

  // The cell MUST stay opaque — that is the whole job of a pinned column, and
  // `bg-inherit` does not work here: TableRow has no background of its own, so
  // the cell would inherit `transparent` and scrolled content would show
  // straight through it.
  //
  // So keep an opaque base and layer the row's states on top via `group/row`,
  // which TableRow already declares. Striping is handled at the table level,
  // where the parity selector lives, keyed off `data-pinned` below.
  const base = cn(
    'sticky z-raised bg-surface-panel',
    'group-hover/row:bg-surface-panel-hover',
  )

  // Logical sides: in a right-to-left table the "left" columns come first, on the right.
  if (leftIndex !== -1) {
    // The rightmost left-pinned column owns the seam.
    const isEdge = leftIndex === left.length - 1
    return {
      className: cn(base, isEdge && cn(SEAM, 'after:end-0')),
      style: { insetInlineStart: pinnedOffset('left', leftIndex, column?.getStart('left')) } as React.CSSProperties,
      // Lets Table's stripe rule reach the pinned cell specifically, rather
      // than repainting every cell in the row to achieve the same thing.
      'data-pinned': 'left' as const,
    }
  }
  if (rightIndex !== -1) {
    // The leftmost right-pinned column owns the seam.
    const isEdge = rightIndex === 0
    return {
      className: cn(base, isEdge && cn(SEAM, 'after:start-0')),
      style: { insetInlineEnd: pinnedOffset('right', rightIndex, column?.getAfter('right')) } as React.CSSProperties,
      'data-pinned': 'right' as const,
    }
  }
  return {
    className: '',
    style: {} as React.CSSProperties,
    'data-pinned': undefined,
  }
}

/**
 * Ids that name a row's checkbox after the row: `aria-labelledby` points at the
 * checkbox itself ("Select row") and at the row's first data cell. The cell is
 * referenced, not read from the data, so the name is what the cell shows.
 */
export function getRowNameIds(prefix: string, rowIndex: number) {
  return {
    checkboxId: `${prefix}-select-${rowIndex}`,
    cellId: `${prefix}-name-${rowIndex}`,
  }
}

/** The column's name in words: its header when that is text, else its id. After the name of its group: "Q1, Actual" */
export function getColumnLabel<TData>(column: Column<TData, unknown>): string {
  const { header } = column.columnDef
  const label = typeof header === 'string' && header ? header : column.id
  const hasGroupName = typeof column.parent?.columnDef.header === 'string' && !!column.parent.columnDef.header
  return hasGroupName ? `${getColumnLabel(column.parent!)}, ${label}` : label
}

/** The first column a person reads as data: not the checkbox, not the expander */
export function isDataColumn(columnId: string) {
  return columnId !== '_select' && columnId !== '_expand' && columnId !== '_row'
}

/**
 * Tells a screen reader how many rows a search left. Always mounted next to the
 * search field, because a live region added together with its text is often not
 * read. Waits for a pause in typing, and is empty when there is no search.
 */
export function SearchResultsStatus({
  query,
  rowCount,
  onePage = false,
}: {
  query: string
  rowCount: number
  /** Server pagination: the search only sees the loaded page. */
  onePage?: boolean
}) {
  const [message, setMessage] = React.useState('')
  React.useEffect(() => {
    if (!query) {
      setMessage('')
      return
    }
    const timer = setTimeout(() => {
      const count = rowCount === 0 ? 'No rows' : `${rowCount} ${rowCount === 1 ? 'row' : 'rows'}`
      setMessage(`${count} found${onePage ? ' on this page' : ''}`)
    }, 500)
    return () => clearTimeout(timer)
  }, [query, rowCount, onePage])

  return (
    <span role="status" className="sr-only">
      {message}
    </span>
  )
}

/** Check if a column allows editing */
export function isColumnEditable<TData>(
  columnId: string,
  editable: boolean,
  table: Table<TData>,
): boolean {
  if (!editable) return false
  // Internal columns are never editable
  if (!isDataColumn(columnId)) return false
  const col = table.getColumn(columnId)
  if (!col) return false
  const meta = col.columnDef.meta as
    | { enableEditing?: boolean }
    | undefined
  // Editable by default unless explicitly disabled
  if (meta?.enableEditing === false) return false
  return true
}
