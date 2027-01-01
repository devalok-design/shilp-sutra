'use client'

import { IconChevronDown, IconPencil } from '@tabler/icons-react'
import { type Cell, type Column, flexRender, type Row } from '@tanstack/react-table'
import { type VirtualItem } from '@tanstack/react-virtual'
import * as React from 'react'

import { Checkbox } from './checkbox'
import {
  getColumnLabel,
  getRowNameIds,
  useDataTableContext,
} from './data-table-context'
import { getMobileSlots, type MobileSlot } from './data-table-mobile'
import { IconButton } from './icon-button'
import { cn } from './lib/utils'
import { Skeleton } from './skeleton'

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

function ListRow<TData>({
  row,
  slots,
  showCheckbox,
  selecting,
  onEdit,
  rowRef,
  ...props
}: {
  row: Row<TData>
  slots: Map<string, MobileSlot>
  showCheckbox: boolean
  /** Select was pressed, so a tap anywhere on the row picks it */
  selecting: boolean
  onEdit?: () => void
  /** Not `ref`: React 18 does not pass that on to a function component */
  rowRef?: React.Ref<HTMLLIElement>
} & React.LiHTMLAttributes<HTMLLIElement> & { 'data-index'?: number }) {
  const { expandable, renderExpanded, onRowClick, rowClassName, rowNamePrefix } = useDataTableContext<TData>()
  const { checkboxId, cellId } = getRowNameIds(rowNamePrefix, row.index)
  const valueId = `${cellId}-value`
  const detailsId = `${cellId}-details`
  // Not `getVisibleCells()`: that puts pinned columns first. A hidden column has no slot.
  const cellsIn = (slot: MobileSlot) => row.getAllCells().filter((cell) => slots.get(cell.column.id) === slot)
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
      ref={rowRef}
      data-state={isSelected ? 'selected' : undefined}
      {...props}
      className={cn(
        'group/row relative border-b border-surface-border-subtle last:border-b-0',
        isTarget && 'hover:bg-surface-panel-hover',
        isSelected && [
          '[--selected-block-fill:var(--selected-block)_var(--selected-block-color,var(--color-surface-panel-active))]',
          'bg-[linear-gradient(var(--selected-block-fill,transparent),var(--selected-block-fill,transparent))]',
          'forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[Highlight]',
        ],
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
          className="absolute inset-0 cursor-pointer rounded-control-inner focus-visible:outline-2 focus-visible:outline-accent-9 focus-visible:-outline-offset-2"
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
          <div
            className={cn(
              'flex flex-wrap items-baseline gap-x-ds-04 gap-y-ds-01',
              // The block and the high-contrast outline are on the whole row, above. A ticked box needs no second tick.
              isSelected && 'selected-row [--selected-block:initial] forced-colors:outline-none',
              isSelected && showCheckbox && '[--selected-end:var(--selected-end-boxed,none)]',
            )}
          >
            {/* No wider than its text, so the dot of a picked row stands by the name and not by the amount. */}
            <div data-row-name className={cn('min-w-0 max-w-max grow basis-32 text-body-md font-medium', isSelected ? 'selected-color' : 'text-surface-fg')}>
              <div id={cellId} className="line-clamp-2 wrap-anywhere">
                {title.map((cell) => (
                  <React.Fragment key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</React.Fragment>
                ))}
              </div>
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
          // As high as the Edit button and level with it, whatever is inside.
          <div key={cell.id} className="-my-1 flex min-h-ds-sm shrink-0 items-center">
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
            className="-my-1"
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
export function DataTableListTotals<TData>({ children }: { /** Takes as much room as the buttons at the end of a row */ children?: React.ReactNode }) {
  const { table, mobileView } = useDataTableContext<TData>()
  const slots = getMobileSlots(table.getVisibleLeafColumns())
  const headers =
    table.getFooterGroups()[0]?.headers.filter(
      // A card shows every column.
      (header) => header.column.columnDef.footer != null && (mobileView === 'card' || slots.get(header.column.id) !== 'hide'),
    ) ?? []
  const title = headers.find((header) => slots.get(header.column.id) === 'title')
  const figures = headers.filter((header) => header !== title)
  if (figures.length === 0) return null
  const heading = title && flexRender(title.column.columnDef.footer, title.getContext())
  return (
    <div className="border-t border-surface-border-subtle bg-surface-panel-hover px-ds-04 py-ds-04 text-body-md font-medium text-surface-fg">
      {figures.length > 1 && heading}
      <div className="flex gap-ds-03">
        <dl className="flex min-w-0 flex-1 flex-col gap-ds-02">
          {figures.map((header) => (
            <div key={header.id} className="flex flex-wrap justify-between gap-x-ds-04">
              <dt>{figures.length === 1 && heading ? heading : getColumnLabel(header.column)}</dt>
              <dd className="ms-auto text-end tabular-nums">{flexRender(header.column.columnDef.footer, header.getContext())}</dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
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
  onEdit,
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
  /** Opens the edit panel for a row */
  onEdit?: (rowId: string) => void
}) {
  const { table, expandable, renderExpanded, onRowClick } = useDataTableContext<TData>()
  const rows = table.getRowModel().rows
  const slots = getMobileSlots(table.getVisibleLeafColumns())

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
      onEdit={onEdit && (() => onEdit(item.id))}
      {...(extra && {
        rowRef: measureRow,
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
      {totals && (
        <DataTableListTotals<TData>>
          {/* The figures end where the figures of the rows end. An action is taken to be one button. */}
          {[...slots.values()].filter((slot) => slot === 'action').map((_, i) => <span key={i} className="w-ds-sm shrink-0" />)}
          {onEdit && !selecting && <span className="w-ds-sm shrink-0" />}
          {expandable && renderExpanded && <span className={cn('shrink-0', onRowClick || selecting ? 'w-ds-sm' : 'w-ico-sm')} />}
        </DataTableListTotals>
      )}
    </div>
  )
}
