'use client'

import { useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { DataTable } from '@devalok/shilp-sutra/ui/data-table'
import { DataTableToolbar, type Density } from '@devalok/shilp-sutra/ui/data-table-toolbar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@devalok/shilp-sutra/ui/table'

type Row = { project: string; owner: string; hours: number }

const DATA: Row[] = [
  { project: 'Orbit redesign', owner: 'Aisha Kapoor', hours: 128 },
  { project: 'Karm mobile app', owner: 'Ben Carter', hours: 64 },
  { project: 'Setu brand kit', owner: 'Chen Wei', hours: 12 },
  { project: 'Docs revamp', owner: 'Diego Alvarez', hours: 47 },
]

const columns: ColumnDef<Row>[] = [
  { accessorKey: 'project', header: 'Project', enableHiding: false },
  { accessorKey: 'owner', header: 'Owner' },
  { accessorKey: 'hours', header: 'Hours' },
]

const ROW_PADDING: Record<Density, string> = {
  compact: 'py-ds-01',
  standard: 'py-ds-03',
  comfortable: 'py-ds-05',
}

export function DataTableToolbarHero() {
  const [search, setSearch] = useState('')
  const [density, setDensity] = useState<Density>('standard')
  const table = useReactTable({
    data: DATA,
    columns,
    state: { globalFilter: search },
    onGlobalFilterChange: setSearch,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })
  const rows = table.getRowModel().rows

  return (
    <div className="w-full">
      <DataTableToolbar
        table={table}
        globalFilter
        globalFilterValue={search}
        onGlobalFilterChange={setSearch}
        density={density}
        onDensityChange={setDensity}
        enableExport={false}
        className="flex-wrap"
      />
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className={ROW_PADDING[density]}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={table.getVisibleLeafColumns().length}>
                No projects match &ldquo;{search}&rdquo;.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export function DataTableToolbarVariants() {
  return (
    <div className="flex w-full flex-col gap-ds-04">
      <p className="text-body-sm text-surface-fg-muted">Built into DataTable, with CSV export</p>
      {/* The buttons stay on one line, so the example scrolls sideways on a phone. */}
      <div className="overflow-x-auto p-ds-01">
        <div className="min-w-md">
          <DataTable columns={columns} data={DATA} toolbar />
        </div>
      </div>
    </div>
  )
}
