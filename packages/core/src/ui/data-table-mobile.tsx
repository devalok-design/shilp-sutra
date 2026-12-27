'use client'

import { IconChevronDown, IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { type Column, flexRender, type Row } from '@tanstack/react-table'
import * as React from 'react'
import { flushSync } from 'react-dom'

import { Button } from './button'
import { getColumnLabel, getRowNameIds, isColumnEditable, isDataColumn, useDataTableContext } from './data-table-context'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { IconButton } from './icon-button'
import { Input } from './input'
import { Label } from './label'
import { BottomSheet } from './lib/bottom-sheet'
import { cn } from './lib/utils'

export type MobileSlot = 'title' | 'value' | 'detail' | 'action' | 'hide'

/**
 * Where each column goes in a phone row. `meta.mobile` decides; without it the
 * first column is the title, the first right-aligned one the value, a column
 * without data (buttons) an action, and the rest are details. There is always a
 * title, because it names the row.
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
  if (!title && !taken.has('title')) {
    const ids = [...slots.keys()]
    const fallback =
      ids.find((id) => slots.get(id) !== 'action' && slots.get(id) !== 'hide') ??
      ids.find((id) => slots.get(id) !== 'hide') ??
      ids[0]
    if (fallback) slots.set(fallback, 'title')
  }
  return slots
}

/** The phone forms that stay a table. `undefined` on a wide screen. */
export interface MobileTable {
  mode: 'slide' | 'choose' | 'open'
  slots: Map<string, MobileSlot>
  /** Select was pressed, so a tap on a row picks it */
  selecting: boolean
  /** `open`: a row has more to show than its title and value */
  canOpen: boolean
  /** Opens the edit panel for a row. Absent when nothing can be edited */
  onEdit?: (rowId: string) => void
}

/**
 * The columns that take turns beside the name in `mobileView="choose"`: the value
 * first, then the other figures, then the rest. Two figures share a turn, because
 * both are narrow.
 */
export function getColumnTurns<TData>(
  columns: Column<TData, unknown>[],
  slots: Map<string, MobileSlot>,
): Column<TData, unknown>[][] {
  const isFigure = (column: Column<TData, unknown>) => column.columnDef.meta?.align === 'right'
  const details = columns.filter((column) => slots.get(column.id) === 'detail')
  const ordered = [
    ...columns.filter((column) => slots.get(column.id) === 'value'),
    ...details.filter(isFigure),
    ...details.filter((column) => !isFigure(column)),
  ]
  const turns: Column<TData, unknown>[][] = []
  for (const column of ordered) {
    const last = turns[turns.length - 1]
    if (last?.length === 1 && isFigure(last[0]) && isFigure(column)) last.push(column)
    else turns.push([column])
  }
  return turns
}

/** Previous, a menu with every choice, next. */
export function ColumnSwitcher<TData>({
  turns,
  index,
  onIndexChange,
}: {
  turns: Column<TData, unknown>[][]
  index: number
  onIndexChange: (index: number) => void
}) {
  const label = (turn: Column<TData, unknown>[]) => turn.map(getColumnLabel).join(' and ')
  return (
    <div role="group" aria-label="Columns" className="flex items-center justify-between gap-ds-03 border-t border-surface-border-subtle py-ds-02">
      <IconButton
        variant="soft"
        color="neutral"
        icon={<IconChevronLeft className="rtl:rotate-180" />}
        aria-label="Previous column"
        // Not disabled at the end: that would drop the focus of the last press.
        aria-disabled={index === 0 || undefined}
        className={cn(index === 0 && 'opacity-action-disabled')}
        onClick={() => index > 0 && onIndexChange(index - 1)}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" color="neutral" endIcon={<IconChevronDown />}>
            <span className="sr-only">Showing</span>{' '}
            {label(turns[index])}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuRadioGroup value={String(index)} onValueChange={(value) => onIndexChange(Number(value))}>
            {turns.map((turn, i) => (
              <DropdownMenuRadioItem key={turn[0].id} value={String(i)}>
                {label(turn)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <IconButton
        variant="soft"
        color="neutral"
        icon={<IconChevronRight className="rtl:rotate-180" />}
        aria-label="Next column"
        aria-disabled={index === turns.length - 1 || undefined}
        className={cn(index === turns.length - 1 && 'opacity-action-disabled')}
        onClick={() => index < turns.length - 1 && onIndexChange(index + 1)}
      />
      <span role="status" className="sr-only">{label(turns[index])}</span>
    </div>
  )
}

/**
 * A soft edge while more columns wait to the side. Without it the last column can
 * end exactly at the edge of the screen, and nothing says that the table slides.
 */
export function SlideFrame({
  scrollRef,
  children,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>
  children: React.ReactNode
}) {
  const [hasMore, setHasMore] = React.useState(false)
  React.useEffect(() => {
    const box = scrollRef.current
    if (!box) return
    // `scrollLeft` counts down from 0 in a right-to-left page.
    const update = () => setHasMore(box.scrollWidth - box.clientWidth - Math.abs(box.scrollLeft) > 1)
    update()
    box.addEventListener('scroll', update, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update)
    observer?.observe(box)
    if (box.firstElementChild) observer?.observe(box.firstElementChild)
    return () => {
      box.removeEventListener('scroll', update)
      observer?.disconnect()
    }
  }, [scrollRef])
  return (
    <div className="relative">
      {children}
      <div
        aria-hidden="true"
        data-has-more={hasMore || undefined}
        className="pointer-events-none absolute inset-y-0 end-0 z-10 w-ds-05 bg-linear-to-l from-surface-fg/10 to-transparent opacity-0 transition-opacity duration-fast-02 data-has-more:opacity-100 rtl:bg-linear-to-r"
      />
    </div>
  )
}

/** `mobileView="open"`: what an opened row shows, each value beside its column name. */
export function MobileRowDetails<TData>({ row, mobile }: { row: Row<TData>; mobile: MobileTable }) {
  const { onRowClick, rowNamePrefix } = useDataTableContext<TData>()
  const { cellId } = getRowNameIds(rowNamePrefix, row.index)
  const cellsIn = (slot: MobileSlot) => row.getAllCells().filter((cell) => mobile.slots.get(cell.column.id) === slot)
  const details = cellsIn('detail')
  const actions = cellsIn('action')
  const { onEdit } = mobile

  return (
    <div className="flex flex-col gap-ds-04">
      {details.length > 0 && (
        <dl className="grid grid-cols-[fit-content(40%)_1fr] gap-x-ds-05 gap-y-ds-03 text-body-md">
          {details.map((cell) => (
            <React.Fragment key={cell.id}>
              <dt className="text-surface-fg-muted">{getColumnLabel(cell.column)}</dt>
              <dd className="min-w-0 wrap-anywhere text-surface-fg">{flexRender(cell.column.columnDef.cell, cell.getContext())}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}
      {(onRowClick || onEdit || actions.length > 0) && (
        <div className="flex flex-wrap items-center gap-ds-03">
          {onRowClick && (
            <Button
              variant="soft"
              color="neutral"
              id={`${cellId}-open`}
              aria-labelledby={`${cellId}-open ${cellId}`}
              onClick={() => onRowClick(row.original)}
            >
              Open
            </Button>
          )}
          {onEdit && (
            <Button
              variant="soft"
              color="neutral"
              id={`${cellId}-edit`}
              aria-labelledby={`${cellId}-edit ${cellId}`}
              onClick={() => onEdit(row.id)}
            >
              Edit
            </Button>
          )}
          {actions.map((cell) => (
            <React.Fragment key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</React.Fragment>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Holds a phone cell to the width of its text, up to a limit, then wraps. A table
 * cell alone would break "4 Dec 2026" before the table starts to slide.
 */
export function MobileCell({
  mobile,
  columnId,
  align,
  children,
}: {
  mobile: MobileTable
  columnId: string
  align?: string
  children: React.ReactNode
}) {
  const isTitle = mobile.slots.get(columnId) === 'title'
  if (isTitle && mobile.mode !== 'slide') {
    // `choose` can have a checkbox and buttons beside it, so there it gives way sooner.
    return <div className={cn('wrap-anywhere', mobile.mode === 'choose' ? 'min-w-16' : 'min-w-24')}>{children}</div>
  }
  return (
    <div
      className={cn(
        'w-max',
        // A figure is never broken. The column grows.
        align === 'right' ? 'ms-auto' : cn('wrap-anywhere', isTitle ? 'max-w-40' : mobile.mode === 'slide' ? 'max-w-60' : mobile.mode === 'choose' ? 'max-w-32' : 'max-w-44'),
        align === 'center' && 'mx-auto',
      )}
    >
      {children}
    </div>
  )
}

/** What a cell of a phone table changes about its padding. */
export function getMobileCellClass(mobile: MobileTable | undefined, columnId: string) {
  // Room for the focus ring of the checkbox, which the pinned title beside it would cover.
  if (mobile?.mode === 'slide' && columnId === '_select') return '[&:has([role=checkbox])]:pr-ds-02'
  // Buttons bring their own space, and the title needs it more.
  if (mobile?.mode === 'choose' && (columnId === '_row' || mobile.slots.get(columnId) === 'action')) return 'ps-0'
  return undefined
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
  const { table, editable, mobile } = useDataTableContext<TData>()
  const id = React.useId()
  // Also the fields that the phone form has no room for.
  const cells = row
    .getAllCells()
    .filter((cell) => (mobile ? mobile.slots.has(cell.column.id) : cell.column.getIsVisible()))
    .filter((cell) => !!cell.column.accessorFn && isColumnEditable(cell.column.id, editable, table))
  const [values, setValues] = React.useState<Record<string, string>>({})

  return (
    <form
      className="flex flex-col gap-ds-05 pt-ds-05"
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

/** The edit panel, for every phone form. */
export function DataTableEditSheet<TData>({
  rowId,
  onClose,
  panelButtonRef,
  rootRef,
}: {
  rowId: string | null
  onClose: () => void
  /** Takes the focus when the edited row is gone */
  panelButtonRef: React.RefObject<HTMLButtonElement | null>
  /** The whole table, for when it has no such button */
  rootRef: React.RefObject<HTMLDivElement | null>
}) {
  const { table, onCellEdit } = useDataTableContext<TData>()
  const row = rowId === null ? undefined : table.getRowModel().rows.find((item) => item.id === rowId)
  const onCellEditRef = React.useRef(onCellEdit)
  const lastRowId = React.useRef(rowId)
  React.useEffect(() => {
    onCellEditRef.current = onCellEdit
    if (rowId !== null) lastRowId.current = rowId
  })
  // One edit at a time, each with the handler of the render before it. A handler
  // that copies the rows it was rendered with would else keep only the last field.
  // It may also have moved the row, or taken it away.
  const save = (rowIdBefore: string, changes: { columnId: string; value: string }[]) => {
    let id = rowIdBefore
    for (const { columnId, value } of changes) {
      const before = table.getCoreRowModel()
      const current = before.rowsById[id]
      if (!current) return
      flushSync(() => onCellEditRef.current?.(current.index, columnId, value))
      const after = table.getCoreRowModel()
      if (after.rowsById[id] || after.rows.length !== before.rows.length) continue
      // The edited field may be the one that `getRowId` returns, so the row has a new id.
      const renamed = after.rows.filter((item) => !before.rowsById[item.id])
      if (renamed.length === 1) id = renamed[0]!.id
    }
  }
  return (
    <BottomSheet
      open={!!row}
      onOpenChange={(open) => !open && onClose()}
      title="Edit row"
      showTitle
      onCloseAutoFocus={(event) => {
        // The Edit button is gone with its row, for example when the new value does not fit the filter.
        if (table.getRowModel().rows.some((item) => item.id === lastRowId.current)) return
        // A button before the search field, which would open the keyboard.
        const next =
          panelButtonRef.current ??
          rootRef.current?.querySelector<HTMLElement>('button:enabled') ??
          rootRef.current?.querySelector<HTMLElement>('input')
        if (!next) return
        event.preventDefault()
        next.focus()
      }}
    >
      {row && <EditPanel key={row.id} row={row} onSave={(changes) => save(row.id, changes)} onClose={onClose} />}
    </BottomSheet>
  )
}
