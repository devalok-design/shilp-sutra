import { type ColumnDef } from '@tanstack/react-table'
import { act, render, screen, waitFor, within } from '@testing-library/react'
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

/** A phone that can be turned: crossing 640px tells the table. */
function setTurnablePhone() {
  let isPhone = true
  const listeners = new Set<(event: { matches: boolean }) => void>()
  window.matchMedia = ((query: string) => ({
    get matches() {
      return isPhone && query.includes('max-width')
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => query.includes('max-width: 639px') && listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia
  return (next: boolean) =>
    act(() => {
      isPhone = next
      listeners.forEach((listener) => listener({ matches: next }))
    })
}

const archive = [{ label: 'Archive', onClick: () => {} }]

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

  it('names a row by its title, wherever that column is', () => {
    render(
      <InvoiceTable
        mobileView={mobileView}
        selectable
        editable
        onRowClick={() => {}}
        columns={[
          { id: 'star', header: 'Star', cell: () => <button type="button">Star</button>, meta: { mobile: 'action' } },
          { accessorKey: 'amount', header: 'Amount', meta: { align: 'right' } },
          { accessorKey: 'number', header: 'Number' },
          { accessorKey: 'client', header: 'Client', meta: { mobile: 'title' } },
        ]}
      />,
    )
    expect(heads().slice(0, 2)).toEqual(['', 'Client'])
    expect(screen.getByRole('checkbox', { name: 'Select row Meru Foods' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: `${mobileView === 'open' ? 'Details' : 'Edit'} Meru Foods` })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Meru Foods' })).toHaveAttribute('data-row-name')
  })

  it('picks a row by a tap while Select is on', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <InvoiceTable
        mobileView={mobileView}
        selectable
        selectableFilter={(row) => row.id !== 'c'}
        onRowClick={onRowClick}
        onSelectionChange={onSelectionChange}
        bulkActions={archive}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Select' }))
    await user.click(screen.getByText('Asha Textiles'))
    expect(onSelectionChange).toHaveBeenLastCalledWith([invoices[1]], new Set(['b']))
    await user.click(screen.getByText('Lotus Clinics'))
    await user.click(screen.getByText('Asha Textiles'))
    expect(onSelectionChange).toHaveBeenLastCalledWith([], new Set())
    expect(onRowClick).not.toHaveBeenCalled()
    expect(screen.queryByText('INV-1') === null).toBe(mobileView !== 'slide')
  })

  it('reports every changed field, also when the id of the row is one of them', async () => {
    const user = userEvent.setup()
    const seen: unknown[][] = []
    function ByNumber() {
      const [data, setData] = React.useState(invoices)
      return (
        <InvoiceTable
          mobileView={mobileView}
          editable
          data={data}
          getRowId={(row) => row.number}
          onCellEdit={(index, columnId, value) => {
            seen.push([data[index]!.client, columnId, value])
            setData(data.map((row, i) => (i === index ? { ...row, [columnId]: value } : row)))
          }}
        />
      )
    }
    render(<ByNumber />)
    if (mobileView === 'open') await user.click(screen.getByRole('button', { name: 'Details Asha Textiles' }))
    await user.click(screen.getByRole('button', { name: 'Edit Asha Textiles' }))
    const panel = within(screen.getByRole('dialog'))
    for (const [label, value] of [['Number', 'INV-9'], ['Paid', '700']] as const) {
      await user.clear(panel.getByLabelText(label))
      await user.type(panel.getByLabelText(label), value)
    }
    await user.click(panel.getByRole('button', { name: 'Save' }))
    expect(seen).toEqual([['Asha Textiles', 'number', 'INV-9'], ['Asha Textiles', 'paid', '700']])
  })

  it('keeps the focus in the table when the edited row is gone and there is no Sort button', async () => {
    const user = userEvent.setup()
    function Shrinking() {
      const [data, setData] = React.useState(invoices)
      return <InvoiceTable mobileView={mobileView} editable data={data} onCellEdit={(index) => setData(data.filter((_, i) => i !== index))} />
    }
    const { container } = render(<Shrinking />)
    if (mobileView === 'open') await user.click(screen.getByRole('button', { name: 'Details Meru Foods' }))
    await user.click(screen.getByRole('button', { name: 'Edit Meru Foods' }))
    await user.type(within(screen.getByRole('dialog')).getByLabelText('Paid'), '1')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(container.contains(document.activeElement)).toBe(true))
    expect(document.activeElement).not.toBe(container)
  })

  it('does not open the edit panel again after the phone was turned', async () => {
    const user = userEvent.setup()
    const turn = setTurnablePhone()
    render(<InvoiceTable mobileView={mobileView} editable />)
    if (mobileView === 'open') await user.click(screen.getByRole('button', { name: 'Details Meru Foods' }))
    await user.click(screen.getByRole('button', { name: 'Edit Meru Foods' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    turn(false)
    expect(screen.queryByRole('dialog')).toBeNull()
    turn(true)
    expect(screen.queryByRole('dialog')).toBeNull()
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

describe('DataTable mobileView="slide", its edges', () => {
  it('draws the focus ring on the pinned cells, which cover the ring of the row', () => {
    render(<InvoiceTable mobileView="slide" selectable onRowClick={() => {}} />)
    const cells = within(screen.getAllByRole('row')[1]).getAllByRole('cell')
    const rings = cells.map((cell) => !!cell.querySelector('[class*="group-focus-visible/row:block"]'))
    expect(rings).toEqual([true, true, false, false, false, false])
    // Room for the ring of the checkbox beside the next pinned cell.
    expect(cells[0]).toHaveClass('[&:has([role=checkbox])]:pr-ds-02')
    expect(cells[0]).not.toHaveClass('[&:has([role=checkbox])]:pr-0')
  })

  it('centres the empty text on the screen, not on the sliding table', () => {
    render(<InvoiceTable mobileView="slide" data={[]} />)
    expect(screen.getByText('No results.')).toHaveClass('sticky', 'w-[100cqi]')
  })

  it('works without ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    render(<InvoiceTable mobileView="slide" />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    vi.unstubAllGlobals()
  })
})

describe('DataTable mobileView="choose"', () => {
  it('has a soft edge while a part of it is off the screen', () => {
    const scrollWidth = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(400)
    const { container } = render(<InvoiceTable mobileView="choose" editable />)
    expect(container.querySelector('[data-has-more]')).toBeInTheDocument()
    scrollWidth.mockRestore()
  })

  it('names a column of a group after both', () => {
    const quarter = (name: string, key: 'amount' | 'paid'): ColumnDef<Invoice, unknown> => ({
      header: name,
      columns: [{ accessorKey: key, header: 'Actual' }],
    })
    render(
      <InvoiceTable mobileView="choose" columns={[{ accessorKey: 'client', header: 'Client' }, quarter('Q1', 'amount'), quarter('Q2', 'paid')]} />,
    )
    expect(screen.getByRole('button', { name: 'Showing Q1, Actual' })).toBeInTheDocument()
  })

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

  it('does not open a row that has nothing more to show', async () => {
    const user = userEvent.setup()
    render(<InvoiceTable mobileView="open" columns={[columns[0], columns[3]]} />)
    await user.click(screen.getByText('Meru Foods'))
    expect(screen.getAllByRole('row')).toHaveLength(4)
  })
})

describe('DataTable expandable', () => {
  it('leaves row.getCanExpand() of a wide table alone', () => {
    setPhone(false)
    const canExpand: boolean[] = []
    render(
      <InvoiceTable
        mobileView="open"
        expandable
        renderExpanded={() => null}
        columns={[
          {
            accessorKey: 'client',
            header: 'Client',
            cell: ({ row }) => {
              canExpand.push(row.getCanExpand())
              return row.original.client
            },
          },
        ]}
      />,
    )
    expect(new Set(canExpand)).toEqual(new Set([false]))
  })
})
