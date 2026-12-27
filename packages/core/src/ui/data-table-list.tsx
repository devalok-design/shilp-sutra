'use client'

import { IconChevronDown, IconPencil } from '@tabler/icons-react'
import { type Cell, type Column, flexRender, type Row } from '@tanstack/react-table'
import { type VirtualItem } from '@tanstack/react-virtual'
import * as React from 'react'
import { flushSync } from 'react-dom'

import { Button } from './button'
import { Checkbox } from './checkbox'
import {
  getColumnLabel,
  getRowNameIds,
  isColumnEditable,
  isDataColumn,
  useDataTableContext,
} from './data-table-context'
import { IconButton } from './icon-button'
import { Input } from './input'
import { Label } from './label'
import { BottomSheet } from './lib/bottom-sheet'
import { PICKED_EDGE } from './lib/picked-edge'
import { cn } from './lib/utils'
import { Skeleton } from './skeleton'

type MobileSlot = 'title' | 'value' | 'detail' | 'action' | 'hide'

/**
 * Where each column goes in a phone row. `meta.mobile` decides; without it the
 * first column is the title, the first right-aligned one the value, a column
 * without data (buttons) an action, and the rest are details.
 */
export function getMobileSlots<TData>(columns: Column<TData, unknown>[]): Map<string, MobileSlot> {
  const slots = new Map<string, MobileSlot>()
  const open: Column<TData, unknown>[] = []
  for (const column of columns) {
    if (!isDataColumn(column.id)) continue
    const meta = column.columnDef.meta
    if (meta?.mobile) slots.set(column.id, meta.mobile)
    else if (meta?.hideBelow) slots.set(column.id, 'hide')
    else if (!column.accessorFn) slots.set(column.id, 'action')
    else open.push(column)
  }
  const taken = new Set(slots.values())
  const title = taken.has('title') ? undefined : open.shift()
  if (title) slots.set(title.id, 'title')
  const value = taken.has('value') ? undefined : open.find((column) => column.columnDef.meta?.align === 'right')
  for (const column of open) slots.set(column.id, column === value ? 'value' : 'detail')
  return slots
}

/** A bare number says nothing without its column name, so figures show it. */
function showsLabel<TData>(column: Column<TData, unknown>) {
  const meta = column.columnDef.meta
  return meta?.mobileLabel ?? meta?.align === 'right'
}

function LabelledCell<TData>({ cell, labelled }: { cell: Cell<TData, unknown>; labelled: boolean }) {
  return (
    <>
      <span className={labelled ? 'text-surface-fg-muted' : 'sr-only'}>{getColumnLabel(cell.column)}</span>{' '}
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </>
  )
}

/** Fields for the editable columns of one row. A phone has no double click. */
function EditPanel<TData>({
  row,
  onSave,
  onClose,
}: {
  row: Row<TData>
  onSave: (changes: { columnId: string; value: string }[]) => void
  onClose: () => void
}) {
  const { table, editable } = useDataTableContext<TData>()
  const id = React.useId()
  const cells = row
    .getVisibleCells()
    .filter((cell) => !!cell.column.accessorFn && isColumnEditable(cell.column.id, editable, table))
  const [values, setValues] = React.useState<Record<string, string>>({})

  return (
    <form
      className="flex flex-col gap-ds-05 pt-ds-03"
      onSubmit={(e) => {
        e.preventDefault()
        const changes = cells.flatMap((cell) => {
          const value = values[cell.column.id]
          return value === undefined || value === String(cell.getValue() ?? '') ? [] : [{ columnId: cell.column.id, value }]
        })
        onClose()
        onSave(changes)
      }}
    >
      <h2 className="text-heading-sm text-surface-fg">Edit row</h2>
      {cells.map((cell) => (
        <div key={cell.id} className="flex flex-col gap-ds-02">
          <Label htmlFor={`${id}-${cell.column.id}`}>{getColumnLabel(cell.column)}</Label>
          <Input
            id={`${id}-${cell.column.id}`}
            value={values[cell.column.id] ?? String(cell.getValue() ?? '')}
            onChange={(e) => {
              const { value } = e.target
              setValues((prev) => ({ ...prev, [cell.column.id]: value }))
            }}
          />
        </div>
      ))}
      <div className="flex gap-ds-03">
        <Button type="button" variant="soft" color="neutral" onClick={onClose}>Cancel</Button>
        <div className="flex-1"><Button type="submit" fullWidth>Save</Button></div>
      </div>
    </form>
  )
}

function ListRow<TData>({
  row,
  slots,
  showCheckbox,
  selecting,
  onEdit,
  ...props
}: {
  row: Row<TData>
  slots: Map<string, MobileSlot>
  showCheckbox: boolean
  /** Select was pressed, so a tap anywhere on the row picks it */
  selecting: boolean
  onEdit?: () => void
} & React.LiHTMLAttributes<HTMLLIElement> & { ref?: React.Ref<HTMLLIElement>; 'data-index'?: number }) {
  const { expandable, renderExpanded, onRowClick, rowClassName, rowNamePrefix } = useDataTableContext<TData>()
  const { checkboxId, cellId } = getRowNameIds(rowNamePrefix, row.index)
  const valueId = `${cellId}-value`
  const detailsId = `${cellId}-details`
  const cellsIn = (slot: MobileSlot) => row.getVisibleCells().filter((cell) => slots.get(cell.column.id) === slot)
  const title = cellsIn('title')
  const values = cellsIn('value')
  const details = cellsIn('detail')
  const actions = cellsIn('action')

  const isSelected = row.getIsSelected()
  const canExpand = expandable && !!renderExpanded
  const isExpanded = canExpand && row.getIsExpanded()
  // The whole row is one target: it picks while picking, else opens the row or
  // its details. With neither, it picks.
  const opensDetails = !onRowClick && canExpand && !selecting
  const opensRow = !!onRowClick && !selecting
  const isPicking = showCheckbox && !opensRow && !opensDetails && row.getCanSelect()
  const isTarget = isPicking || opensRow || opensDetails

  return (
    <li
      data-state={isSelected ? 'selected' : undefined}
      {...props}
      className={cn(
        'group/row relative border-b border-surface-border-subtle last:border-b-0',
        isTarget && 'hover:bg-surface-panel-hover',
        isSelected && PICKED_EDGE.full,
        rowClassName?.(row.original),
      )}
    >
      {/* Beside the content and not around it, so links and buttons in the cells
          stay valid. They sit above it. */}
      {isPicking ? (
        // eslint-disable-next-line jsx-a11y/label-has-associated-control -- a larger target for the checkbox, which has its own name
        <label htmlFor={checkboxId} className="absolute inset-0 cursor-pointer" />
      ) : isTarget ? (
        <button
          type="button"
          aria-labelledby={cellId}
          aria-describedby={[values.length > 0 && valueId, details.length > 0 && detailsId].filter(Boolean).join(' ') || undefined}
          aria-expanded={opensDetails ? isExpanded : undefined}
          onClick={() => (opensRow ? onRowClick?.(row.original) : row.toggleExpanded())}
          className="absolute inset-0 cursor-pointer rounded-control-inner outline-hidden focus-visible:outline-2 focus-visible:outline-accent-9 focus-visible:-outline-offset-2"
        />
      ) : null}

      <div className="flex items-start gap-ds-03 px-ds-04 py-ds-04 [&_:is(a,button,input,select,textarea)]:relative">
        {showCheckbox && (
          <Checkbox
            id={checkboxId}
            checked={isSelected}
            disabled={!row.getCanSelect()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            aria-labelledby={`${checkboxId} ${cellId}`}
            className="shrink-0"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-ds-01">
          {/* An amount that does not fit beside the name takes its own line. */}
          <div className="flex flex-wrap items-baseline gap-x-ds-04 gap-y-ds-01">
            <div id={cellId} className="line-clamp-2 min-w-32 flex-1 wrap-anywhere text-body-md font-medium text-surface-fg">
              {title.map((cell) => (
                <React.Fragment key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</React.Fragment>
              ))}
            </div>
            {values.length > 0 && (
              <div id={valueId} className="ms-auto max-w-full text-end text-body-md text-surface-fg tabular-nums">
                {values.map((cell) => (
                  <div key={cell.id}>
                    <LabelledCell cell={cell} labelled={cell.column.columnDef.meta?.mobileLabel === true} />
                  </div>
                ))}
              </div>
            )}
          </div>
          {details.length > 0 && (
            <div id={detailsId} className="flex flex-wrap items-center gap-x-ds-04 gap-y-ds-01 text-body-sm text-surface-fg-muted">
              {details.map((cell) => (
                <div key={cell.id} className={cn('min-w-0 max-w-full wrap-anywhere', cell.column.columnDef.meta?.align === 'right' && 'tabular-nums')}>
                  <LabelledCell cell={cell} labelled={showsLabel(cell.column)} />
                </div>
              ))}
            </div>
          )}
        </div>

        {actions.map((cell) => (
          <div key={cell.id} className="shrink-0">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </div>
        ))}
        {onEdit && !selecting && (
          <IconButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon={<IconPencil />}
            id={`${cellId}-edit`}
            aria-label="Edit"
            aria-labelledby={`${cellId}-edit ${cellId}`}
            onClick={onEdit}
            // Level with the first line, which is lower than the button.
            className="-my-1"
          />
        )}
        {canExpand && !opensDetails && (
          <IconButton
            variant="ghost"
            color="neutral"
            size="sm"
            icon={<IconChevronDown className={cn('transition-transform duration-fast-02', isExpanded && 'rotate-180')} />}
            id={`${cellId}-expand`}
            aria-label="Details"
            aria-labelledby={`${cellId}-expand ${cellId}`}
            aria-expanded={isExpanded}
            onClick={() => row.toggleExpanded()}
          />
        )}
        {opensDetails && (
          <IconChevronDown
            aria-hidden="true"
            className={cn('size-ico-sm shrink-0 text-surface-fg-subtle transition-transform duration-fast-02', isExpanded && 'rotate-180')}
          />
        )}
      </div>

      {isExpanded && <div className="relative bg-surface-sunken p-ds-05">{renderExpanded!(row.original)}</div>}
    </li>
  )
}

/**
 * The column footers, as pairs of name and figure. The title column's footer
 * ("Total") names them: on its own line, or beside the figure if there is one.
 */
export function DataTableListTotals<TData>() {
  const { table } = useDataTableContext<TData>()
  const slots = getMobileSlots(table.getVisibleLeafColumns())
  const headers = table.getFooterGroups()[0]?.headers.filter((header) => header.column.columnDef.footer != null) ?? []
  const title = headers.find((header) => slots.get(header.column.id) === 'title')
  const figures = headers.filter((header) => header !== title)
  if (figures.length === 0) return null
  const heading = title && flexRender(title.column.columnDef.footer, title.getContext())
  return (
    <div className="border-t border-surface-border-subtle bg-surface-panel-hover px-ds-04 py-ds-04 text-body-md font-medium text-surface-fg">
      {figures.length > 1 && heading}
      <dl className="flex flex-col gap-ds-02">
        {figures.map((header) => (
          <div key={header.id} className="flex flex-wrap justify-between gap-x-ds-04">
            <dt>{figures.length === 1 && heading ? heading : getColumnLabel(header.column)}</dt>
            <dd className="ms-auto text-end tabular-nums">{flexRender(header.column.columnDef.footer, header.getContext())}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/**
 * `mobileView="list"`: one row each, with the name, one value on the right and
 * small details below. Same table instance as the wide table, so sorting,
 * filters, picking and paging carry over. Internal, not exported to consumers.
 */
export function DataTableList<TData>({
  loading,
  skeletonRowCount,
  noResultsText,
  emptyState,
  showCheckboxes,
  selecting,
  totals,
  scrollRef,
  maxHeight,
  virtualItems,
  totalVirtualSize,
  measureRow,
}: {
  loading?: boolean
  skeletonRowCount: number
  noResultsText?: string
  emptyState?: React.ReactNode
  showCheckboxes: boolean
  selecting: boolean
  totals: boolean
  scrollRef: React.Ref<HTMLDivElement>
  maxHeight?: number
  virtualItems?: VirtualItem[]
  totalVirtualSize?: number
  measureRow?: (node: Element | null) => void
}) {
  const { table, editable, onCellEdit } = useDataTableContext<TData>()
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const onCellEditRef = React.useRef(onCellEdit)
  React.useEffect(() => {
    onCellEditRef.current = onCellEdit
  })
  // One edit at a time, each with the handler of the render before it. A handler
  // that copies the rows it was rendered with would else keep only the last field.
  const saveEdits = (rowIndex: number, changes: { columnId: string; value: string }[]) => {
    for (const { columnId, value } of changes) {
      flushSync(() => onCellEditRef.current?.(rowIndex, columnId, value))
    }
  }
  const rows = table.getRowModel().rows
  const slots = getMobileSlots(table.getVisibleLeafColumns())
  const canEdit =
    editable &&
    table.getVisibleLeafColumns().some((column) => !!column.accessorFn && isColumnEditable(column.id, editable, table))
  const editingRow = editingId === null ? undefined : rows.find((row) => row.id === editingId)

  if (loading) {
    return (
      <div aria-busy="true">
        {Array.from({ length: skeletonRowCount }, (_, i) => (
          <div key={i} className="flex flex-col gap-ds-02 border-b border-surface-border-subtle px-ds-04 py-ds-04 last:border-b-0">
            <div className="flex justify-between gap-ds-04">
              <Skeleton variant="text" className="h-5 w-1/2" animation="pulse" />
              <Skeleton variant="text" className="h-5 w-1/5" animation="pulse" />
            </div>
            <Skeleton variant="text" className="h-4 w-1/3" animation="pulse" />
          </div>
        ))}
      </div>
    )
  }

  if (!rows.length) {
    return (
      <div className={cn('py-ds-07 text-center', !emptyState && 'text-surface-fg-subtle')}>
        {emptyState || noResultsText || 'No results.'}
      </div>
    )
  }

  const row = (item: Row<TData>, extra?: { index: number }) => (
    <ListRow
      key={item.id}
      row={item}
      slots={slots}
      showCheckbox={showCheckboxes}
      selecting={selecting}
      onEdit={canEdit ? () => setEditingId(item.id) : undefined}
      {...(extra && {
        ref: measureRow,
        'data-index': extra.index,
        'aria-setsize': rows.length,
        'aria-posinset': extra.index + 1,
      })}
    />
  )

  return (
    <div>
      <div ref={scrollRef} className={virtualItems ? 'overflow-y-auto' : undefined} style={virtualItems ? { maxHeight } : undefined}>
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- Safari drops the list role when the bullets are gone */}
        <ul
          role="list"
          style={
            virtualItems?.length
              ? {
                  paddingTop: virtualItems[0].start,
                  paddingBottom: Math.max(0, (totalVirtualSize ?? 0) - virtualItems[virtualItems.length - 1].end),
                }
              : undefined
          }
        >
          {virtualItems ? virtualItems.map((item) => row(rows[item.index], item)) : rows.map((item) => row(item))}
        </ul>
      </div>
      {totals && <DataTableListTotals<TData> />}
      <BottomSheet open={!!editingRow} onOpenChange={(open) => !open && setEditingId(null)} title="Edit row">
        {editingRow && (
          <EditPanel
            key={editingRow.id}
            row={editingRow}
            onSave={(changes) => saveEdits(editingRow.index, changes)}
            onClose={() => setEditingId(null)}
          />
        )}
      </BottomSheet>
    </div>
  )
}
