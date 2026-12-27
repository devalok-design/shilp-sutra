'use client'

import { flexRender } from '@tanstack/react-table'
import * as React from 'react'

import { getColumnMetaClasses, getPinnedCellStyle, useDataTableContext } from './data-table-context'
import { cn } from './lib/utils'
import { TableCell, TableFooter, TableRow } from './table'

/** The columns' `footer`, as one row under the table. Internal. */
export function DataTableFooter() {
  const { table, columnPinningState } = useDataTableContext()
  const headers = table.getFooterGroups()[0]?.headers ?? []
  if (!headers.some((header) => header.column.columnDef.footer != null)) return null

  return (
    <TableFooter>
      <TableRow>
        {headers.map((header) => {
          const pinned = getPinnedCellStyle(header.column.id, columnPinningState, header.column)
          return (
            <TableCell
              key={header.id}
              className={cn(
                pinned.className,
                pinned.className && 'bg-surface-panel-hover',
                getColumnMetaClasses(header.column.columnDef.meta as Record<string, unknown>),
              )}
              style={pinned.style}
              data-pinned={pinned['data-pinned']}
            >
              {flexRender(header.column.columnDef.footer, header.getContext())}
            </TableCell>
          )
        })}
      </TableRow>
    </TableFooter>
  )
}
