'use client'

import { IconChevronDown, IconChevronRight, IconPencil, IconSearch } from '@tabler/icons-react'
import {
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type TableState,
  type Updater,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { Checkbox } from './checkbox'
import { DataTableBody } from './data-table-body'
import { type BulkAction,type BulkActionsPosition, DataTableBulkActions } from './data-table-bulk-actions'
import { DataTableCards } from './data-table-card'
import {
  DataTableProvider,
  type EditingCell,
  getRowNameIds,
  isColumnEditable,
  SearchResultsStatus,
} from './data-table-context'
import { DataTableFooter } from './data-table-footer'
import { DataTableHeader } from './data-table-header'
import { DataTableList, DataTableListTotals } from './data-table-list'
import {
  ColumnSwitcher,
  DataTableEditSheet,
  getColumnTurns,
  getMobileSlots,
  type MobileTable,
  SlideFrame,
} from './data-table-mobile'
import { DataTableMobileBar } from './data-table-mobile-bar'
import { DataTablePagination } from './data-table-pagination'
import { DataTableToolbar, type Density, runTableExport } from './data-table-toolbar'
import { Icon } from './icon'
import { IconButton } from './icon-button'
import type { SelectedColor, SelectedMark } from './lib/selected-mark'
import { cn } from './lib/utils'
import { Table } from './table'

// Re-export public types so consumers' imports don't break
export type { BulkAction } from './data-table-bulk-actions'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: 'left' | 'center' | 'right'
    hideBelow?: 'sm' | 'md' | 'lg'
    /** Where the column goes with `mobileView="list"` */
    mobile?: 'title' | 'value' | 'detail' | 'action' | 'hide'
    /** Show the column's name beside its value on a phone. Default: only for right-aligned details */
    mobileLabel?: boolean
  }
}

/**
 * Props for DataTable — a feature-rich TanStack Table wrapper supporting sorting, filtering,
 * pagination, row selection, inline editing, row expansion, column pinning, and virtualization.
 *
 * All features are opt-in via boolean flags. The component manages its own internal state for
 * sorting, filtering, pagination, and selection — just pass `columns` and `data`.
 *
 * **Feature flags:** `sortable` | `filterable` | `globalFilter` | `paginated` | `selectable` |
 * `toolbar` | `editable` | `expandable` | `virtualRows`
 *
 * **Columns:** Use TanStack Table's `ColumnDef<TData, TValue>` type. Set
 * `meta: { enableEditing: false }` on a column to disable cell editing for that column.
 *
 * @example
 * // Minimal read-only table:
 * const columns: ColumnDef<User, string>[] = [
 *   { accessorKey: 'name', header: 'Name' },
 *   { accessorKey: 'email', header: 'Email' },
 * ]
 * <DataTable columns={columns} data={users} />
 *
 * @example
 * // Full-featured admin table with sorting, pagination, and selection:
 * <DataTable
 *   columns={projectColumns}
 *   data={projects}
 *   sortable
 *   paginated
 *   pageSize={20}
 *   selectable
 *   onSelectionChange={(rows) => setSelectedProjects(rows)}
 *   toolbar
 * />
 *
 * @example
 * // Virtualized table for large datasets (10k+ rows):
 * <DataTable
 *   columns={logColumns}
 *   data={allLogs}
 *   virtualRows
 *   virtualRowHeight={40}
 *   maxHeight={500}
 * />
 *
 * @example
 * // Table with expandable rows for nested detail:
 * <DataTable
 *   columns={orderColumns}
 *   data={orders}
 *   expandable
 *   renderExpanded={(order) => <OrderLineItems items={order.lineItems} />}
 * />
 * // These are just a few ways — feel free to combine props creatively!
 */
/**
 * A full-featured data table built on TanStack Table with sorting, filtering,
 * pagination, row selection, inline cell editing, expandable rows, column pinning,
 * a toolbar with density/export controls, and optional row virtualization.
 */
export interface DataTableProps<TData, TValue> {
  /** Column definitions passed to TanStack Table. */
  columns: ColumnDef<TData, TValue>[]
  /** Row data */
  data: TData[]
  /** Additional class name for the wrapper div */
  className?: string
  /** Text shown when the table has no rows */
  noResultsText?: string
  /** Enable column sorting (click headers to sort) */
  sortable?: boolean
  /** Enable per-column filter inputs below headers */
  filterable?: boolean
  /** Enable a global search input above the table */
  globalFilter?: boolean
  /** Enable pagination controls below the table */
  paginated?: boolean
  /** Number of rows per page when paginated (default 10) */
  pageSize?: number
  /** Options for the page size selector dropdown (default [10, 20, 50, 100]) */
  pageSizeOptions?: number[]
  /** Enable row selection with checkboxes */
  selectable?: boolean
  /**
   * Callback when row selection changes.
   * Second argument `selectedIds` is the set of selected row IDs — the natural
   * complement of the `selectedIds` controlled prop, so you never have to
   * re-derive them yourself.
   */
  onSelectionChange?: (selectedRows: TData[], selectedIds: Set<string>) => void
  /** Show toolbar above the table with column visibility, density, and export controls */
  toolbar?: boolean
  /** Row density — controls cell vertical padding */
  density?: Density
  /** How a selected row is marked. Unset, it follows the nearest `data-selected-mark`. */
  selectedMark?: SelectedMark
  /** The colour of the current item's words and icon. Unset, it follows the nearest `data-selected-color`. */
  selectedColor?: SelectedColor
  /** Initial column pinning configuration */
  columnPinning?: { left?: string[]; right?: string[] }

  // --- Cell Editing ---
  /** Enable inline cell editing (double-click to edit) */
  editable?: boolean
  /** Callback when a cell value is edited */
  onCellEdit?: (rowIndex: number, columnId: string, value: unknown) => void

  // --- Row Expansion ---
  /** Enable expandable rows with detail panels */
  expandable?: boolean
  /** Render function for expanded row content */
  renderExpanded?: (row: TData) => React.ReactNode

  // --- Virtualization ---
  /** Enable row virtualization for large datasets */
  virtualRows?: boolean
  /**
   * Estimated height of each virtual row in pixels (default 48). Real heights are
   * measured after mount, so this only has to be close — it decides the initial
   * scroll extent and how many rows render before the first measurement pass.
   */
  virtualRowHeight?: number
  /**
   * Maximum height of the table's scroll container in pixels. With
   * `virtualRows` it defaults to 600. With `stickyHeader` (and no
   * `virtualRows`) there is no cap unless you pass one, and the header only
   * sticks once you do.
   */
  maxHeight?: number

  // --- Server-side sorting ---
  /** Callback for server-side sorting. When provided, sorting is manual (no client-side sort). */
  onSort?: (key: string, direction: 'asc' | 'desc' | false) => void

  // --- Empty state ---
  /** Custom ReactNode to render when data is empty (replaces noResultsText) */
  emptyState?: React.ReactNode

  // --- Loading ---
  /** Show shimmer skeleton rows instead of data */
  loading?: boolean

  // --- Controlled selection ---
  /** Controlled set of selected row IDs — syncs internal selection state */
  selectedIds?: Set<string>
  /** Per-row filter to determine if a row is selectable */
  selectableFilter?: (row: TData) => boolean
  /** Custom row ID getter */
  getRowId?: (row: TData) => string

  // --- Server-side pagination ---
  /** Server-side pagination config. When provided, pagination is manual. */
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
  }

  // --- Single-expand mode ---
  /** When true, only one row can be expanded at a time */
  singleExpand?: boolean

  // --- Sticky header ---
  /**
   * When true, the header sticks to the top of the table's own scroll box
   * while the rows scroll. Pass `maxHeight` to give the table that box (with
   * `virtualRows` it already has one, 600px by default). Without a height the
   * table grows to its content and the header scrolls away with the page: the
   * table's wrapper keeps `overflow-auto` for horizontal scroll, and that
   * blocks sticking to the page.
   */
  stickyHeader?: boolean

  // --- Row click ---
  /** Callback when a row is clicked (not fired from interactive elements) */
  onRowClick?: (row: TData) => void

  // --- Bulk actions ---
  /** Actions shown in a floating bar when rows are selected */
  bulkActions?: BulkAction<TData>[]
  /** Where the bulk-actions bar renders. @default 'bottom' */
  bulkActionsPosition?: BulkActionsPosition

  // --- Mobile view ---
  /**
   * What the table becomes below the `sm` breakpoint. Place columns with `meta.mobile`.
   * - `list`: one row each. To find, read or pick a row.
   * - `slide`: the whole table, and the title column stays. To compare many figures.
   * - `choose`: the title and one or two columns, with a switcher. To compare one figure.
   * - `open`: the title and the value. A tap opens the rest of the row.
   * - `card`: every field in a box.
   * - `table` (default): the wide table, which slides sideways.
   */
  mobileView?: 'card' | 'choose' | 'list' | 'open' | 'slide' | 'table'

  // --- Totals ---
  /** Show the columns' `footer` under the rows. Off by default. */
  totals?: boolean

  // --- Toolbar export ---
  /**
   * Whether to show the Export CSV button in the toolbar. Defaults to `true`
   * (the button has always rendered whenever `toolbar` is on). Pass `false` to
   * hide it — worth doing with server-side `pagination`, where the built-in CSV
   * export can only see the current page's rows; `onExport` is the other answer
   * there, since it lets you fetch the full set yourself.
   */
  enableExport?: boolean
  /**
   * Override the default client-side CSV export. Receives the currently visible
   * (filtered) rows so you can trigger a server-side full export or apply custom
   * formatting. When provided, the built-in CSV logic is skipped entirely.
   */
  onExport?: (visibleRows: TData[]) => void

  // --- Per-column filter control ---
  /**
   * Restrict filter inputs to specific column IDs. Only effective when
   * `filterable` is true. When omitted, all columns without
   * `enableColumnFilter: false` in their `ColumnDef` get a filter input
   * (existing behaviour). When provided, only the listed columns get inputs.
   *
   * @example
   * // Show filter inputs only for name and email columns
   * <DataTable filterable filterableColumns={['name', 'email']} />
   */
  filterableColumns?: string[]

  // --- Conditional row styling ---
  /**
   * Return a className string for a given row — applied to the `<tr>` in table
   * layout, to the `<li>` with `mobileView="list"` and to the `Card` with `mobileView="card"`.
   *
   * The return value is passed through `cn()` verbatim, so an invented class
   * silently does nothing. Use real token steps (`bg-error-3`, `bg-warning-3`).
   *
   * @example
   * rowClassName={(row) => row.status === 'overdue' ? 'bg-error-3' : undefined}
   */
  rowClassName?: (row: TData) => string | undefined
}

// The server has no layout, and React warns about useLayoutEffect there.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function DataTable<TData, TValue>({
  columns,
  data,
  className,
  noResultsText,
  sortable = false,
  filterable = false,
  globalFilter = false,
  paginated = false,
  pageSize: initialPageSize,
  pageSizeOptions,
  selectable = false,
  onSelectionChange,
  toolbar = false,
  density: initialDensity = 'standard',
  selectedMark,
  selectedColor,
  columnPinning: initialColumnPinning,
  editable = false,
  onCellEdit,
  expandable = false,
  renderExpanded,
  virtualRows = false,
  virtualRowHeight = 48,
  maxHeight,
  onSort,
  emptyState,
  loading = false,
  selectedIds,
  selectableFilter,
  getRowId: getRowIdProp,
  pagination: serverPagination,
  singleExpand = false,
  stickyHeader = false,
  onRowClick,
  bulkActions,
  bulkActionsPosition = 'bottom',
  mobileView = 'table',
  totals = false,
  enableExport,
  onExport,
  filterableColumns,
  rowClassName,
}: DataTableProps<TData, TValue>) {
  // Detect below-sm viewport (640px) for card mode — separate from useIsMobile (768px)
  const [isBelowSm, setIsBelowSm] = useState(false)
  // Before paint, so a table opened on a phone does not show its wide form first.
  useBrowserLayoutEffect(() => {
    const mql = window.matchMedia('(max-width: 639px)')
    const onChange = () => setIsBelowSm(mql.matches)
    mql.addEventListener('change', onChange)
    setIsBelowSm(mql.matches)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const showCards = mobileView === 'card' && isBelowSm
  const showList = mobileView === 'list' && isBelowSm
  // The checkboxes wait for the Select button when picking exists for actions.
  const [selecting, setSelecting] = useState(false)
  const picksForActions = selectable && !!bulkActions?.length
  const mobileMode =
    isBelowSm && (mobileView === 'slide' || mobileView === 'choose' || mobileView === 'open') ? mobileView : undefined
  const isPhoneForm = showList || !!mobileMode
  const [editingRowId, setEditingRowId] = useState<string | null>(null)
  const panelButtonRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [turnIndex, setTurnIndex] = useState(0)

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilterValue, setGlobalFilterValue] = useState('')
  const [paginationState, setPaginationState] = useState<PaginationState>({
    pageIndex: serverPagination ? serverPagination.page - 1 : 0,
    pageSize: serverPagination?.pageSize ?? initialPageSize ?? 10,
  })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [columnPinningState, setColumnPinningState] =
    useState<ColumnPinningState>({
      left: initialColumnPinning?.left ?? [],
      right: initialColumnPinning?.right ?? [],
    })
  const [density, setDensity] = useState<Density>(initialDensity)
  const [editingCell, setEditingCell] = useState<EditingCell>(null)
  const [expanded, setExpanded] = useState<ExpandedState>({})

  // Ref for the virtual scroll container
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Guard to prevent onSelectionChange firing when syncing from selectedIds prop
  const isSyncingFromPropRef = useRef(false)
  // Guard to prevent onSelectionChange firing on mount (initial empty selection)
  const isFirstRenderRef = useRef(true)

  // Sync controlled selectedIds to internal rowSelection
  useEffect(() => {
    if (selectedIds) {
      isSyncingFromPropRef.current = true
      const newSelection: RowSelectionState = {}
      selectedIds.forEach((id) => {
        newSelection[id] = true
      })
      setRowSelection(newSelection)
    }
  }, [selectedIds])

  // Sync server pagination page to internal state
  useEffect(() => {
    if (serverPagination) {
      setPaginationState((prev) => ({
        ...prev,
        pageIndex: serverPagination.page - 1,
        pageSize: serverPagination.pageSize,
      }))
    }
  }, [serverPagination?.page, serverPagination?.pageSize]) // eslint-disable-line react-hooks/exhaustive-deps

  // Server-side sorting handler
  const handleSortingChange = useCallback(
    (updater: Updater<SortingState>) => {
      // onSort runs here, not inside the setSorting updater: React may run an
      // updater twice, or during a render.
      setSorting(updater)
      if (!onSort) return
      const next = typeof updater === 'function' ? updater(sorting) : updater
      if (next.length === 0 && sorting.length > 0) {
        // Sorting cleared
        onSort(sorting[0].id, false)
      } else if (next.length > 0) {
        onSort(next[0].id, next[0].desc ? 'desc' : 'asc')
      }
    },
    [onSort, sorting],
  )

  // Single-expand handler
  const handleExpandedChange = useCallback(
    (updater: Updater<ExpandedState>) => {
      setExpanded((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater
        if (!singleExpand) return next
        // If next is boolean true (expand all), just use it
        if (next === true) return next
        if (typeof next !== 'object') return next
        // Determine which row was just toggled on
        const prevKeys = typeof prev === 'object' ? Object.keys(prev).filter((k) => (prev as Record<string, boolean>)[k]) : []
        const nextKeys = Object.keys(next).filter((k) => (next as Record<string, boolean>)[k])
        // Find newly expanded row
        const newlyExpanded = nextKeys.filter((k) => !prevKeys.includes(k))
        if (newlyExpanded.length > 0) {
          // Keep only the most recently expanded row
          return { [newlyExpanded[newlyExpanded.length - 1]]: true } as ExpandedState
        }
        // If no new rows, means a row was collapsed — return as-is
        return next
      })
    },
    [singleExpand],
  )

  // Stable ref for server pagination callback to avoid useCallback invalidation
  const onPageChangeRef = useRef(serverPagination?.onPageChange)
  useEffect(() => {
    onPageChangeRef.current = serverPagination?.onPageChange
  }, [serverPagination?.onPageChange])

  // Server-side pagination handler
  const handlePaginationChange = useCallback(
    (updater: Updater<PaginationState>) => {
      // onPageChange runs outside the updater, for the same reason as onSort.
      setPaginationState(updater)
      const next = typeof updater === 'function' ? updater(paginationState) : updater
      // Only call onPageChange if the page actually changed
      if (next.pageIndex !== paginationState.pageIndex) {
        onPageChangeRef.current?.(next.pageIndex + 1)
      }
    },
    [paginationState],
  )

  const rowNamePrefix = React.useId()

  // Checkbox column prepended when selectable is enabled.
  // Memoized (like expandColumn below): flexRender mounts a function cell as a
  // component, so a fresh `cell` function each render is a new component type
  // and React remounts the control, dropping keyboard focus to <body>.
  const selectColumn = useMemo<ColumnDef<TData, unknown>>(() => ({
    id: '_select',
    header: ({ table: t }) => (
      <Checkbox
        size="sm"
        checked={t.getIsAllPageRowsSelected()}
        indeterminate={t.getIsSomePageRowsSelected()}
        onCheckedChange={(v) => t.toggleAllPageRowsSelected(!!v)}
        aria-label="Select all rows"
      />
    ),
    cell: ({ row }) => {
      const { checkboxId, cellId } = getRowNameIds(rowNamePrefix, row.index)
      return (
        <Checkbox
          id={checkboxId}
          size="sm"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label="Select row"
          aria-labelledby={`${checkboxId} ${cellId}`}
        />
      )
    },
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
  }), [rowNamePrefix])

  // Expand toggle column — aria-expanded lives on the BUTTON (not the row),
  // in a dedicated column with a visually-hidden header (Roselli expando spec).
  const expandColumn = useMemo<ColumnDef<TData, unknown>>(() => ({
    id: '_expand',
    header: () => <span className="sr-only">Expand rows</span>,
    cell: ({ row }) => (
      <button
        type="button"
        onClick={() => row.toggleExpanded()}
        aria-expanded={row.getIsExpanded()}
        aria-label={row.getIsExpanded() ? 'Collapse row' : 'Expand row'}
        className="flex items-center justify-center p-ds-01 rounded-control-inner hover:bg-surface-panel-hover transition-colors"
      >
        <Icon
          icon={IconChevronRight}
          size="sm"
          className={cn(
            'transition-transform duration-fast-02 ease-productive-standard',
            row.getIsExpanded() && 'rotate-90',
          )}
        />
      </button>
    ),
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
  }), [])

  // The last column on a phone: opens the row, or its edit panel.
  const mobileRowColumn = useMemo<ColumnDef<TData, unknown>>(() => {
    const opens = mobileMode === 'open'
    return {
      id: '_row',
      header: () => <span className="sr-only">{opens ? 'Details' : 'Edit'}</span>,
      cell: ({ row }) => {
        const { cellId } = getRowNameIds(rowNamePrefix, row.index)
        return (
          <div className="-my-1 flex justify-end">
          <IconButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon={opens ? <IconChevronDown className={cn('transition-transform duration-fast-02', row.getIsExpanded() && 'rotate-180')} /> : <IconPencil />}
            id={`${cellId}-row`}
            aria-label={opens ? 'Details' : 'Edit'}
            aria-labelledby={`${cellId}-row ${cellId}`}
            aria-expanded={opens ? row.getIsExpanded() : undefined}
            onClick={() => (opens ? row.toggleExpanded() : setEditingRowId(row.id))}
          />
          </div>
        )
      },
      enableSorting: false,
      enableColumnFilter: false,
      enableHiding: false,
    }
  }, [mobileMode, rowNamePrefix])

  // Assemble all columns in order: select?, expand?, ...user columns
  const allColumns = [
    ...(selectable ? [selectColumn] : []),
    ...(expandable && mobileMode !== 'open' ? [expandColumn] : []),
    ...columns,
    ...(mobileMode ? [mobileRowColumn] : []),
  ]

  // Determine if using server-side pagination
  const useServerPagination = !!serverPagination
  const showPagination = paginated || useServerPagination

  // Build state object once — sorting and filtering contribute independently
  const tableState: Partial<TableState> = {
    columnVisibility,
    columnPinning: columnPinningState,
  }
  if (sortable) tableState.sorting = sorting
  if (filterable || globalFilter) {
    tableState.columnFilters = columnFilters
    tableState.globalFilter = globalFilterValue
  }
  if (showPagination) tableState.pagination = paginationState
  if (selectable) tableState.rowSelection = rowSelection
  if (expandable || mobileMode === 'open') tableState.expanded = expanded

  // Determine server-side sort mode
  const isServerSort = sortable && !!onSort

  const table = useReactTable({
    data,
    columns: allColumns,
    state: tableState,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinningState,
    getCoreRowModel: getCoreRowModel(),
    ...(sortable && {
      onSortingChange: isServerSort ? handleSortingChange : setSorting,
      ...(isServerSort
        ? { manualSorting: true }
        : { getSortedRowModel: getSortedRowModel() }),
    }),
    ...((filterable || globalFilter) && {
      onColumnFiltersChange: setColumnFilters,
      onGlobalFilterChange: setGlobalFilterValue,
      getFilteredRowModel: getFilteredRowModel(),
    }),
    ...(showPagination && {
      onPaginationChange: useServerPagination
        ? handlePaginationChange
        : setPaginationState,
      ...(useServerPagination
        ? {
            manualPagination: true,
            pageCount: Math.ceil(
              serverPagination!.total / serverPagination!.pageSize,
            ),
          }
        : { getPaginationRowModel: getPaginationRowModel() }),
    }),
    ...(selectable && {
      onRowSelectionChange: setRowSelection,
      enableRowSelection: selectableFilter
        ? (row: Row<TData>) => selectableFilter(row.original)
        : true,
    }),
    // Always set: TanStack keeps an option that a later render leaves out.
    getRowCanExpand: mobileMode === 'open' ? () => true : undefined,
    ...((expandable || mobileMode === 'open') && {
      onExpandedChange: singleExpand ? handleExpandedChange : setExpanded,
      getExpandedRowModel: getExpandedRowModel(),
    }),
    ...(getRowIdProp && {
      getRowId: (row: TData) => getRowIdProp(row),
    }),
  })

  // Get selected rows for bulk actions (derived from rowSelection + data, not table instance)
  const selectedRows = useMemo(() => {
    if (!bulkActions || !selectable) return []
    const selectedRowIds = Object.keys(rowSelection).filter((k) => rowSelection[k])
    return data.filter((_, i) => {
      const id = getRowIdProp ? getRowIdProp(data[i]) : String(i)
      return selectedRowIds.includes(id)
    })
  }, [bulkActions, selectable, rowSelection, data, getRowIdProp])

  const hasSelectedRows = selectedRows.length > 0
  const isSelecting = picksForActions && (selecting || hasSelectedRows)
  // Rows picked from outside start it too. Without this, unticking the last one
  // would take away the box that has the focus.
  useEffect(() => {
    if (isPhoneForm && picksForActions && hasSelectedRows) setSelecting(true)
  }, [isPhoneForm, picksForActions, hasSelectedRows])

  // On a phone the same table shows fewer columns, and only the title is pinned.
  // In `choose` and `open` nothing slides under it: there it only comes first.
  // Laid over the state instead of set in it: the person's own choice of columns
  // comes back on a wider screen.
  const canEditRows =
    isPhoneForm &&
    editable &&
    table.getAllLeafColumns().some((column) => !!column.accessorFn && isColumnEditable(column.id, editable, table))
  let mobile: MobileTable | undefined
  let turns: Column<TData, unknown>[][] = []
  let turn = 0
  let pinnedCells = columnPinningState
  if (mobileMode) {
    const available = table.getAllLeafColumns().filter((column) => columnVisibility[column.id] !== false)
    const slots = getMobileSlots(available)
    if (mobileMode === 'choose') turns = getColumnTurns(available, slots)
    turn = Math.min(turnIndex, Math.max(0, turns.length - 1))
    const hasRowColumn =
      mobileMode === 'open'
        ? canEditRows || (expandable && !!renderExpanded) || !!onRowClick || [...slots.values()].some((slot) => slot === 'detail' || slot === 'action')
        : canEditRows
    mobile = {
      mode: mobileMode,
      slots,
      selecting: isSelecting,
      canOpen: mobileMode === 'open' && hasRowColumn,
      onEdit: canEditRows ? setEditingRowId : undefined,
    }
    const visibility: VisibilityState = {}
    for (const { id } of table.getAllLeafColumns()) {
      const slot = slots.get(id)
      visibility[id] =
        id === '_select' ? !picksForActions || isSelecting
        : id === '_expand' ? expandable
        : id === '_row' ? hasRowColumn
        : mobileMode === 'slide' ? !!slot && slot !== 'hide'
        : slot === 'title' ? true
        : mobileMode === 'choose' ? slot === 'action' || !!turns[turn]?.some((column) => column.id === id)
        : slot === 'value'
    }
    const title = available.find((column) => slots.get(column.id) === 'title')
    const pinning = {
      left: title ? ['_select', ...(mobileMode === 'choose' ? ['_expand'] : []), title.id].filter((id) => visibility[id]) : [],
      right: [],
    }
    pinnedCells = mobileMode === 'slide' ? pinning : { left: [], right: [] }
    table.setOptions((prev) => ({
      ...prev,
      state: { ...prev.state, columnVisibility: visibility, columnPinning: pinning },
    }))
  }

  // Stable refs to avoid effect re-fires from inline callbacks
  const onSelectionChangeRef = useRef(onSelectionChange)
  const getRowIdRef = useRef(getRowIdProp)
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange
    getRowIdRef.current = getRowIdProp
  }, [onSelectionChange, getRowIdProp])

  // Fire selection callback when row selection changes (skip on mount and when syncing from prop)
  useEffect(() => {
    // Skip the very first render — rowSelection starts as {} and firing here
    // would send an empty array to every handler on mount, causing spurious
    // refetches, query invalidations, and route refreshes in real apps.
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }
    if (isSyncingFromPropRef.current) {
      isSyncingFromPropRef.current = false
      return
    }
    if (!onSelectionChangeRef.current) return
    const selectedRowIds = Object.keys(rowSelection).filter((k) => rowSelection[k])
    const selected = data.filter((_, i) => {
      const id = getRowIdRef.current ? getRowIdRef.current(data[i]) : String(i)
      return selectedRowIds.includes(id)
    })
    // Pass selected IDs as second arg — the natural complement of the `selectedIds`
    // controlled prop so consumers never have to re-derive them.
    onSelectionChangeRef.current(selected, new Set(selectedRowIds))
  }, [rowSelection, data])

  const rows = table.getRowModel().rows

  // The panel closes with its row or with the phone form. Forget the row then, or
  // the panel would open again by itself when they come back.
  const isEditedRowGone = editingRowId !== null && !(canEditRows && rows.some((row) => row.id === editingRowId))
  useEffect(() => {
    if (isEditedRowGone) setEditingRowId(null)
  }, [isEditedRowGone])

  // Virtualizer — always called but only active when virtualRows is true.
  // `virtualRowHeight` is only the ESTIMATE: each rendered row group carries
  // `virtualizer.measureElement` as its ref, so real heights (including an
  // expanded row's detail panel) are measured and folded into `getTotalSize()`.
  // Without that, an expanded panel and the row after it resolve to the same
  // offset and paint on top of each other.
  const virtualizer = useVirtualizer<HTMLDivElement, Element>({
    count: virtualRows ? rows.length : 0,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => virtualRowHeight,
    overscan: 10,
  })

  // Number of skeleton rows for loading state
  const skeletonRowCount = serverPagination?.pageSize ?? initialPageSize ?? 5

  // Total rows for pagination display
  const totalRowCount = useServerPagination
    ? serverPagination!.total
    : table.getFilteredRowModel().rows.length

  // Build context value for sub-components
  const contextValue = useMemo(
    () => ({
      table,
      allColumns: allColumns.map((col) => ({
        id: (col as { id?: string }).id,
        header: (col as { header?: unknown }).header,
      })),
      columnPinningState: pinnedCells,
      sortable,
      filterable,
      filterableColumns,
      editable,
      expandable,
      virtualRows,
      selectable,
      rowNamePrefix,
      mobileView,
      mobile,
      editingCell,
      setEditingCell,
      onCellEdit,
      renderExpanded,
      onRowClick,
      rowClassName,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      table,
      allColumns.length,
      columnPinningState,
      sortable,
      filterable,
      filterableColumns,
      editable,
      expandable,
      virtualRows,
      selectable,
      rowNamePrefix,
      mobileView,
      mobile,
      editingCell,
      onCellEdit,
      renderExpanded,
      onRowClick,
      rowClassName,
    ],
  )

  // Virtual items for body
  const virtualItems = virtualRows ? virtualizer.getVirtualItems() : undefined
  const totalVirtualSize = virtualRows ? virtualizer.getTotalSize() : undefined
  const measureRow = virtualizer.measureElement

  // Determine if we need a scroll wrapper for virtualization
  const tableContent = (
    <Table
      // A tap opens the row, so the row is the target of a finger.
      density={mobileMode === 'open' ? 'comfortable' : density}
      aria-busy={loading || undefined}
      // Table's own wrapper is the scroll container: a sticky header sticks to
      // its nearest scrollport, and this wrapper always is one (overflow-auto,
      // kept for horizontal scroll). So bound IT, rather than an outer div that
      // the header can never see.
      containerRef={scrollContainerRef}
      // virtualRows always had a 600px box; stickyHeader is capped only when
      // the caller asks for a height, so no existing table changes size.
      containerProps={{
        className: mobileMode && '@container',
        ...((virtualRows || (stickyHeader && maxHeight !== undefined)) && {
          style: { maxHeight: `${maxHeight ?? 600}px` },
        }),
      }}
    >
      <DataTableHeader stickyHeader={stickyHeader} />
      <DataTableBody
        loading={loading}
        skeletonRowCount={skeletonRowCount}
        noResultsText={noResultsText}
        emptyState={emptyState}
        virtualItems={virtualItems}
        totalVirtualSize={totalVirtualSize}
        measureRow={measureRow}
      />
      {totals && !loading && rows.length > 0 && <DataTableFooter />}
    </Table>
  )

  return (
    <DataTableProvider value={contextValue}>
      <div ref={rootRef} data-selected-mark={selectedMark} data-selected-color={selectedColor} className={cn(className)}>
        {/* Toolbar */}
        {toolbar && !isPhoneForm && (
          <DataTableToolbar
            table={table}
            globalFilter={globalFilter}
            globalFilterValue={globalFilterValue}
            onGlobalFilterChange={setGlobalFilterValue}
            density={density}
            onDensityChange={setDensity}
            // Defaults to true — the Export button has shipped unconditionally
            // since the toolbar existed, so defaulting it off (even only for
            // server pagination) would silently delete a live affordance from
            // every consumer on upgrade. Opt out with enableExport={false}.
            enableExport={enableExport ?? true}
            onExport={onExport}
          />
        )}

        {/* Global search input — only show standalone when toolbar is disabled */}
        {globalFilter && !toolbar && !isPhoneForm && (
          <div className="flex items-center gap-ds-03 pb-ds-04 border-b border-surface-border mb-ds-04">
            <Icon icon={IconSearch} size="sm" className="text-surface-fg-subtle" />
            <input
              type="text"
              value={globalFilterValue}
              onChange={(e) => setGlobalFilterValue(e.target.value)}
              placeholder="Search all columns..."
              aria-label="Search all columns"
              className={cn(
                'flex-1 bg-transparent text-body-md',
                'text-surface-fg placeholder:text-surface-fg-subtle',
                'outline-hidden rounded-control',
                // Input's focus treatment; invisible at rest (no border, no fill).
                'focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2',
              )}
            />
            <SearchResultsStatus
              query={globalFilterValue}
              rowCount={table.getFilteredRowModel().rows.length}
              onePage={table.options.manualPagination}
            />
          </div>
        )}

        {isPhoneForm && (
          <DataTableMobileBar<TData>
            globalFilter={globalFilter}
            globalFilterValue={globalFilterValue}
            onGlobalFilterChange={setGlobalFilterValue}
            showColumns={toolbar}
            columnVisibility={columnVisibility}
            onExport={toolbar && (enableExport ?? true) ? () => runTableExport(table, onExport, (column) => columnVisibility[column.id] !== false) : undefined}
            canSelect={picksForActions}
            selecting={isSelecting}
            onSelectingChange={setSelecting}
            panelButtonRef={panelButtonRef}
          />
        )}

        {turns.length > 1 && <ColumnSwitcher turns={turns} index={turn} onIndexChange={setTurnIndex} />}

        {/* List or cards on small screens, or standard table */}
        {showList ? (
          <DataTableList<TData>
            loading={loading}
            skeletonRowCount={skeletonRowCount}
            noResultsText={noResultsText}
            emptyState={emptyState}
            showCheckboxes={selectable && (isSelecting || !picksForActions)}
            selecting={isSelecting}
            totals={totals}
            scrollRef={scrollContainerRef}
            maxHeight={maxHeight ?? 600}
            virtualItems={virtualItems}
            totalVirtualSize={totalVirtualSize}
            measureRow={measureRow}
            onEdit={canEditRows ? setEditingRowId : undefined}
          />
        ) : showCards ? (
          <>
            <DataTableCards
              loading={loading}
              skeletonRowCount={skeletonRowCount}
              noResultsText={noResultsText}
              emptyState={emptyState}
            />
            {totals && !loading && rows.length > 0 && <DataTableListTotals />}
          </>
        ) : mobileMode === 'slide' || mobileMode === 'choose' ? (
          <SlideFrame scrollRef={scrollContainerRef}>{tableContent}</SlideFrame>
        ) : (
          tableContent
        )}

        {/* Pagination controls */}
        {showPagination && (
          <DataTablePagination
            table={table}
            totalRowCount={totalRowCount}
            useServerPagination={useServerPagination}
            pageSizeOptions={pageSizeOptions}
          />
        )}

        {isPhoneForm && editable && (
          <DataTableEditSheet<TData> rowId={editingRowId} onClose={() => setEditingRowId(null)} panelButtonRef={panelButtonRef} rootRef={rootRef} />
        )}

        {/* Bulk action bar */}
        {bulkActions && selectable && hasSelectedRows && (
          <DataTableBulkActions
            table={table}
            selectedRows={selectedRows}
            bulkActions={bulkActions}
            position={bulkActionsPosition}
          />
        )}
      </div>
    </DataTableProvider>
  )
}
DataTable.displayName = 'DataTable'
