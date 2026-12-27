import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DataTable, type DataTableColumnDef } from '../data-table'

type Row = { id: string; name: string }
const data: Row[] = [
  { id: '1', name: 'Asha' },
  { id: '2', name: 'Bilal' },
]
const columns: DataTableColumnDef<Row>[] = [{ accessorKey: 'name', header: 'Name' }]

afterEach(() => vi.restoreAllMocks())

/** A page that keeps its own state, as an app does. */
function ServerTable({
  onPage,
  onSort,
}: {
  onPage: (page: number) => void
  onSort: (key: string, direction: 'asc' | 'desc' | false) => void
}) {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState('none')
  return (
    <>
      <p>{`page ${page}, sort ${sort}`}</p>
      <DataTable
        columns={columns}
        data={data}
        sortable
        onSort={(key, direction) => {
          onSort(key, direction)
          setSort(`${key} ${direction}`)
        }}
        paginated
        pagination={{
          page,
          pageSize: 2,
          total: 10,
          onPageChange: (next) => {
            onPage(next)
            setPage(next)
          },
        }}
      />
    </>
  )
}

describe('DataTable calls the app once per action, in Strict Mode too', () => {
  const setup = () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onPage = vi.fn()
    const onSort = vi.fn()
    render(
      <StrictMode>
        <ServerTable onPage={onPage} onSort={onSort} />
      </StrictMode>,
    )
    return { user: userEvent.setup(), errors, onPage, onSort }
  }

  it('onPageChange', async () => {
    const { user, errors, onPage } = setup()
    await user.click(screen.getByRole('button', { name: /next/i }))
    await user.click(screen.getByRole('button', { name: /next/i }))
    expect(onPage.mock.calls).toEqual([[2], [3]])
    expect(screen.getByText('page 3, sort none')).toBeInTheDocument()
    expect(errors).not.toHaveBeenCalled()
  })

  it('onSort: ascending, descending, then cleared', async () => {
    const { user, errors, onSort } = setup()
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: /name/i }))
    expect(onSort.mock.calls).toEqual([
      ['name', 'asc'],
      ['name', 'desc'],
      ['name', false],
    ])
    expect(errors).not.toHaveBeenCalled()
  })
})
