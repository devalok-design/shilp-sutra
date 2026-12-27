import { type ColumnDef } from '@tanstack/react-table'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { DataTable, type DataTableProps } from '../data-table'

interface Invoice {
  id: string
  client: string
  number: string
  due: string
  amount: number
  paid: number
}

const invoices: Invoice[] = [
  { id: 'a', client: 'Meru Foods', number: 'INV-3', due: '2027-01-09', amount: 9900, paid: 100 },
  { id: 'b', client: 'Asha Textiles', number: 'INV-1', due: '2026-12-04', amount: 184500, paid: 200 },
  { id: 'c', client: 'Lotus Clinics', number: 'INV-2', due: '2026-11-30', amount: 48200, paid: 300 },
]

const columns: ColumnDef<Invoice, unknown>[] = [
  { accessorKey: 'client', header: 'Client', footer: 'Total' },
  { accessorKey: 'number', header: 'Number' },
  { accessorKey: 'due', header: 'Due date', meta: { hideBelow: 'sm', mobile: 'detail' } },
  { accessorKey: 'amount', header: 'Amount', meta: { align: 'right' }, footer: '242600' },
  { accessorKey: 'paid', header: 'Paid', meta: { align: 'right' }, footer: '600' },
]

function InvoiceTable(props: Partial<DataTableProps<Invoice, unknown>>) {
  return <DataTable columns={columns} data={invoices} getRowId={(row) => row.id} {...props} />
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

const heads = () => screen.getAllByRole('columnheader').map((cell) => cell.textContent)
const firstCells = () =>
  within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map((row) => within(row).getAllByRole('cell')[0].textContent)

describe.each(['slide', 'choose', 'open'] as const)('DataTable mobileView="%s"', (mobileView) => {
  it('shows every column on a wide screen', () => {
    setPhone(false)
    render(<InvoiceTable mobileView={mobileView} editable />)
    expect(heads()).toEqual(['Client', 'Number', 'Due date', 'Amount', 'Paid'])
    expect(screen.queryByRole('button', { name: /sort, filter/i })).toBeNull()
  })

  it('sorts from the panel', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable mobileView={mobileView} sortable />)
    await user.click(screen.getByRole('button', { name: 'Sort' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('radio', { name: 'Client' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(firstCells()[0]).toBe('Asha Textiles'))
  })

  it('shows the checkboxes after Select and names them by the row', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(<InvoiceTable mobileView={mobileView} selectable onSelectionChange={onSelectionChange} bulkActions={[{ label: 'Archive', onClick: () => {} }]} />)
    expect(screen.queryByRole('checkbox')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Select' }))
    expect(screen.getAllByRole('checkbox', { name: /select all/i })).toHaveLength(1)
    await user.click(screen.getByRole('checkbox', { name: 'Select row Asha Textiles' }))
    expect(onSelectionChange).toHaveBeenLastCalledWith([invoices[1]], new Set(['b']))
  })

  it('edits every field of a row in the panel, also one that does not show', async () => {
    const user = userEvent.setup()
    const onCellEdit = vi.fn()
    render(<InvoiceTable mobileView={mobileView} editable onCellEdit={onCellEdit} />)
    if (mobileView === 'open') await user.click(screen.getByRole('button', { name: 'Details Meru Foods' }))
    await user.click(screen.getByRole('button', { name: 'Edit Meru Foods' }))
    const field = within(screen.getByRole('dialog')).getByLabelText('Paid')
    await user.clear(field)
    await user.type(field, '9900')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(0, 'paid', '9900')
  })

  it('exports every column', async () => {
    const user = userEvent.setup()
    let csv: Blob | undefined
    const create = vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      csv = blob as Blob
      return 'blob:x'
    })
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<InvoiceTable mobileView={mobileView} sortable toolbar editable expandable renderExpanded={() => 'More'} />)
    await user.click(screen.getByRole('button', { name: 'Sort' }))
    await user.click(screen.getByRole('button', { name: /export csv/i }))
    expect((await csv!.text()).split('\n')[0]).toBe('Client,Number,Due date,Amount,Paid')
    for (const spy of [create, revoke, click]) spy.mockRestore()
  })

  it('draws only some of the rows of a long table', () => {
    const many = Array.from({ length: 2000 }, (_, i) => ({ ...invoices[0], id: String(i) }))
    render(<InvoiceTable mobileView={mobileView} data={many} virtualRows />)
    expect(screen.queryAllByText('Meru Foods').length).toBeLessThan(100)
  })

  it('has as many loading cells as columns, and says when it is empty', () => {
    const { rerender } = render(<InvoiceTable mobileView={mobileView} loading pageSize={2} />)
    const rows = within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row')
    expect(rows).toHaveLength(2)
    expect(within(rows[0]).getAllByRole('cell')).toHaveLength(heads().length)
    rerender(<InvoiceTable mobileView={mobileView} data={[]} noResultsText="No invoices" />)
    expect(screen.getByText('No invoices')).toBeInTheDocument()
  })

  it('shows your own details of a row', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable mobileView={mobileView} expandable renderExpanded={(row) => <p>Sent to {row.client}</p>} />)
    await user.click(screen.getAllByRole('button', { name: /^(Expand row|Details)/ })[0])
    expect(screen.getByText('Sent to Meru Foods')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(<InvoiceTable mobileView={mobileView} sortable filterable globalFilter editable totals />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('DataTable mobileView="slide"', () => {
  it('keeps every column and holds the title in place', () => {
    render(<InvoiceTable mobileView="slide" columnPinning={{ right: ['paid'] }} />)
    expect(heads()).toEqual(['Client', 'Number', 'Due date', 'Amount', 'Paid'])
    expect(screen.getByRole('columnheader', { name: 'Client' })).toHaveAttribute('data-pinned', 'left')
    expect(screen.getByRole('columnheader', { name: 'Paid' })).not.toHaveAttribute('data-pinned')
  })
})

describe('DataTable mobileView="choose"', () => {
  it('starts with the value, and the arrows and the menu change the columns', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable mobileView="choose" totals />)
    expect(screen.getByText('242600')).toBeInTheDocument()
    expect(heads()).toEqual(['Client', 'Amount', 'Paid'])
    const previous = screen.getByRole('button', { name: 'Previous column' })
    const next = screen.getByRole('button', { name: 'Next column' })
    expect(previous).toHaveAttribute('aria-disabled', 'true')

    await user.click(next)
    expect(heads()).toEqual(['Client', 'Number'])
    // No total in this column, so no row for it.
    expect(screen.queryByText('Total')).toBeNull()
    // `hideBelow` does not hide a column that `meta.mobile` places.
    await user.click(next)
    expect(heads()).toEqual(['Client', 'Due date'])
    expect(screen.getByRole('columnheader', { name: 'Due date' })).not.toHaveClass('hidden')
    // The last press leaves the focus on the arrow.
    expect(next).toHaveAttribute('aria-disabled', 'true')
    expect(next).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Showing Due date' }))
    await user.click(screen.getByRole('menuitemradio', { name: 'Amount and Paid' }))
    await waitFor(() => expect(heads()).toEqual(['Client', 'Amount', 'Paid']))
  })
})

describe('DataTable mobileView="open"', () => {
  it('opens the row in place with the other columns', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable mobileView="open" />)
    expect(heads()).toEqual(['Client', 'Amount', 'Details'])
    const button = screen.getByRole('button', { name: 'Details Meru Foods' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await user.click(screen.getByText('Meru Foods'))
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('INV-3')).toBeInTheDocument()
    expect(screen.getByText('2027-01-09')).toBeInTheDocument()
  })

  it('keeps onRowClick as a button in the opened row', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    render(<InvoiceTable mobileView="open" onRowClick={onRowClick} />)
    await user.click(screen.getByText('Meru Foods'))
    expect(onRowClick).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Open Meru Foods' }))
    expect(onRowClick).toHaveBeenCalledExactlyOnceWith(invoices[0])
  })
})
