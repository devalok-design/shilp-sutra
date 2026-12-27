import { type ColumnDef } from '@tanstack/react-table'
import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { DataTable } from '../data-table'

// Alone in its own file on purpose: React reports a missing key once per
// component per module load, so any earlier DataTable render would hide it.

interface Person {
  name: string
  email: string
}

const columns: ColumnDef<Person, unknown>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
]

const data: Person[] = [
  { name: 'Alice Smith', email: 'alice@example.com' },
  { name: 'Bob Jones', email: 'bob@example.com' },
]

it('DataTable renders without a React missing-key error', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <DataTable
      columns={columns}
      data={data}
      sortable
      filterable
      globalFilter
      toolbar
      selectable
      expandable
      renderExpanded={(row) => row.email}
      paginated
    />,
  )
  const keyErrors = consoleError.mock.calls.filter((call) =>
    String(call[0]).includes('unique "key" prop'),
  )
  consoleError.mockRestore()
  expect(keyErrors).toEqual([])
})
