import { type ColumnDef } from '@tanstack/react-table'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { DataTable, type DataTableProps } from '../data-table'
import { getDirectionLabels } from '../data-table-mobile-bar'

interface Invoice {
  id: string
  client: string
  number: string
  due: string
  amount: number
}

const invoices: Invoice[] = [
  { id: 'a', client: 'Meru Foods', number: 'INV-3', due: '2027-01-09', amount: 9900 },
  { id: 'b', client: 'Asha Textiles', number: 'INV-1', due: '2026-12-04', amount: 184500 },
  { id: 'c', client: 'Lotus Clinics', number: 'INV-2', due: '2026-11-30', amount: 48200 },
]

const columns: ColumnDef<Invoice, unknown>[] = [
  { accessorKey: 'client', header: 'Client', footer: 'Total' },
  { accessorKey: 'number', header: 'Number' },
  { accessorKey: 'due', header: 'Due date' },
  {
    accessorKey: 'amount',
    header: 'Amount',
    meta: { align: 'right' },
    footer: ({ table }) => table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.amount, 0),
  },
]

function InvoiceTable(props: Partial<DataTableProps<Invoice, unknown>>) {
  return <DataTable columns={columns} data={invoices} getRowId={(row) => row.id} mobileView="list" {...props} />
}

const originalMatchMedia = window.matchMedia
function setPhone(isPhone: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: isPhone && query.includes('max-width'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

beforeEach(() => setPhone(true))
afterEach(() => {
  window.matchMedia = originalMatchMedia
})

const names = () => screen.getAllByRole('listitem').map((item) => /Meru Foods|Asha Textiles|Lotus Clinics/.exec(item.textContent ?? '')?.[0])

describe('DataTable mobileView="list"', () => {
  it('is a list on a phone and a table on a wide screen', () => {
    const { unmount } = render(<InvoiceTable />)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.queryByRole('table')).toBeNull()
    unmount()
    setPhone(false)
    render(<InvoiceTable />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('does not change a table that asks for nothing', () => {
    render(<InvoiceTable mobileView={undefined} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText('Total')).toBeNull()
  })

  it('sorts from the panel, with directions in words', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable sortable />)
    await user.click(screen.getByRole('button', { name: 'Sort' }))
    const panel = await screen.findByRole('dialog', { name: 'Sort' })
    await user.click(within(panel).getByRole('radio', { name: 'Client' }))
    await user.click(within(panel).getByRole('button', { name: 'Show 3 rows' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(names()).toEqual(['Asha Textiles', 'Lotus Clinics', 'Meru Foods'])
  })

  it('tells a server sort what was chosen, and when it is cleared', async () => {
    const onSort = vi.fn()
    const user = userEvent.setup()
    render(<InvoiceTable sortable onSort={onSort} />)
    await user.click(screen.getByRole('button', { name: 'Sort' }))
    const panel = await screen.findByRole('dialog')
    await user.click(within(panel).getByRole('radio', { name: 'Client' }))
    expect(onSort).toHaveBeenLastCalledWith('client', 'asc')
    await user.click(within(panel).getByRole('button', { name: 'Clear' }))
    expect(onSort).toHaveBeenLastCalledWith('client', false)
  })

  it('filters from the panel, says how many rows are left and marks the button', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable filterable totals />)
    expect(screen.getByText('242600')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Filter' }))
    const panel = await screen.findByRole('dialog', { name: 'Filter' })
    await user.type(within(panel).getByRole('textbox', { name: 'Client' }), 'lotus')
    await user.click(within(panel).getByRole('button', { name: 'Show 1 row' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(names()).toEqual(['Lotus Clinics'])
    expect(screen.getByRole('button', { name: /Filter.*1 active/ })).toBeInTheDocument()
    // The total follows the filter: once in the row, once in the totals.
    expect(screen.getAllByText('48200')).toHaveLength(2)
  })

  it('shows the boxes after Select, and a tap on the row picks it', async () => {
    const onSelectionChange = vi.fn()
    const onRowClick = vi.fn()
    const user = userEvent.setup()
    render(
      <InvoiceTable
        selectable
        onRowClick={onRowClick}
        onSelectionChange={onSelectionChange}
        bulkActions={[{ label: 'Archive', onClick: () => {} }]}
      />,
    )
    expect(screen.queryByRole('checkbox')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Meru Foods' }))
    expect(onRowClick).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Select' }))
    await user.click(screen.getByRole('checkbox', { name: 'Select row Meru Foods' }))
    expect(onSelectionChange.mock.lastCall?.[0]).toEqual([invoices[0]])
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('toolbar', { name: 'Bulk actions' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(onSelectionChange.mock.lastCall?.[0]).toEqual([])
  })

  it('keeps every field when one save changes two, with a handler that copies its rows', async () => {
    function Editable() {
      const [rows, setRows] = React.useState(invoices)
      return (
        <InvoiceTable
          data={rows}
          editable
          onCellEdit={(index, columnId, value) =>
            setRows(rows.map((row, i) => (i === index ? { ...row, [columnId]: value } : row)))
          }
        />
      )
    }
    const user = userEvent.setup()
    render(<Editable />)
    await user.click(screen.getByRole('button', { name: 'Edit Meru Foods' }))
    const panel = await screen.findByRole('dialog', { name: 'Edit row' })
    const client = within(panel).getByRole('textbox', { name: 'Client' })
    const number = within(panel).getByRole('textbox', { name: 'Number' })
    await user.clear(client)
    await user.type(client, 'Meru Kitchens')
    await user.clear(number)
    await user.type(number, 'INV-9')
    await user.click(within(panel).getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByText('Meru Kitchens')).toBeInTheDocument()
    expect(screen.getByText('INV-9')).toBeInTheDocument()
  })

  it('opens the details of a row', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable expandable renderExpanded={(row) => <p>Details of {row.client}</p>} />)
    const row = screen.getByRole('button', { name: 'Meru Foods' })
    expect(row).toHaveAttribute('aria-expanded', 'false')
    await user.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Details of Meru Foods')).toBeInTheDocument()
  })

  it('places columns where meta.mobile says', () => {
    render(
      <InvoiceTable
        columns={[
          { accessorKey: 'number', header: 'Number', meta: { mobile: 'detail' } },
          { accessorKey: 'client', header: 'Client', meta: { mobile: 'title' } },
          { accessorKey: 'due', header: 'Due date', meta: { mobile: 'hide' } },
          { accessorKey: 'amount', header: 'Amount', meta: { mobile: 'value' } },
        ]}
        onRowClick={() => {}}
      />,
    )
    const row = screen.getByRole('button', { name: 'Meru Foods' })
    expect(row).toHaveAccessibleDescription('Amount 9900 Number INV-3')
    expect(screen.queryByText('2027-01-09')).toBeNull()
  })

  it('has no accessibility faults while picking', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <InvoiceTable
        sortable
        filterable
        globalFilter
        totals
        selectable
        editable
        expandable
        renderExpanded={() => null}
        bulkActions={[{ label: 'Archive', onClick: () => {} }]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Select' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('DataTable totals', () => {
  it('adds a row under a wide table', () => {
    setPhone(false)
    render(<InvoiceTable totals />)
    expect(screen.getByRole('row', { name: 'Total 242600' })).toBeInTheDocument()
  })
})

describe('getDirectionLabels', () => {
  it.each([
    ['Asha', 'A to Z'],
    [12, 'Lowest first'],
    ['2026-12-04', 'Oldest first'],
    [new Date(0), 'Oldest first'],
    [undefined, 'Ascending'],
  ])('%s reads %s', (sample, label) => {
    expect(getDirectionLabels(sample).asc).toBe(label)
  })
})
