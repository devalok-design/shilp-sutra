import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Autocomplete } from '../ui/autocomplete'
import { Combobox } from '../ui/combobox'
import { SidebarMenuButton, SidebarMenuSubButton, SidebarProvider } from '../ui/sidebar'
import { TreeItem, TreeView } from '../ui/tree-view'
import { MultiSelectPopover } from './multi-select-popover'

const EDGE = 'bg-[linear-gradient(var(--color-accent-9),var(--color-accent-9))]'
/** An accent step used as a whole-row fill, with or without a state prefix. */
const FILL = /(^|[\s:])bg-accent-\d/

const OPTIONS = [
  { value: 'a', label: 'Asha' },
  { value: 'b', label: 'Ishan' },
]

describe('picked rows have no colour fill', () => {
  it('TreeView marks the picked row with an edge', () => {
    render(
      <TreeView defaultSelected={['a']}>
        <TreeItem itemId="a" label="Contracts" />
        <TreeItem itemId="b" label="Invoices" />
      </TreeView>,
    )
    const picked = document.querySelector('[data-tree-item="a"]')!
    expect(picked.className).toContain(EDGE)
    expect(picked.className).not.toMatch(FILL)
    expect(screen.getByText('Contracts')).toHaveClass('font-medium')
    expect(document.querySelector('[data-tree-item="b"]')!.className).not.toContain(EDGE)
  })

  it('Sidebar marks the current page once, with or without asChild', () => {
    render(
      <SidebarProvider>
        <SidebarMenuButton isActive>Own button</SidebarMenuButton>
        <SidebarMenuButton isActive asChild>
          <a href="/tasks">Link</a>
        </SidebarMenuButton>
        <SidebarMenuSubButton isActive href="/late">
          Sub link
        </SidebarMenuSubButton>
      </SidebarProvider>,
    )
    const own = screen.getByRole('button', { name: 'Own button' })
    // The moving bar is the mark here, so the background edge is off.
    expect(own.className).toContain('data-[active=true]:bg-none')
    expect(own.querySelectorAll('.bg-accent-9')).toHaveLength(1)
    for (const name of ['Link', 'Sub link']) {
      const link = screen.getByRole('link', { name })
      expect(link.className).toContain(`data-[active=true]:${EDGE}`)
      expect(link.className).not.toMatch(FILL)
    }
  })

  it('MultiSelectPopover shows a tick', async () => {
    render(
      <MultiSelectPopover
        items={[{ id: 'a', label: 'Asha' }, { id: 'b', label: 'Ishan' }]}
        value={['a']}
        onValueChange={() => {}}
      >
        <button type="button">People</button>
      </MultiSelectPopover>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'People' }))
    const picked = await screen.findByRole('option', { name: 'Asha' })
    expect(picked.querySelector('svg')).not.toBeNull()
    expect(screen.getByText('Asha')).toHaveClass('font-medium')
    expect(screen.getByText('Ishan')).not.toHaveClass('font-medium')
    expect(picked.className).not.toMatch(FILL)
  })

  it('Combobox highlights in grey', async () => {
    render(<Combobox options={OPTIONS} value="a" onValueChange={() => {}} />)
    await userEvent.click(screen.getByRole('combobox'))
    fireEvent.mouseEnter(await screen.findByRole('option', { name: 'Ishan' }))
    expect(screen.getByRole('option', { name: 'Ishan' }).className).toContain('bg-surface-panel-hover')
    for (const option of screen.getAllByRole('option')) expect(option.className).not.toMatch(FILL)
    expect(screen.getByRole('option', { name: 'Asha' }).querySelector('svg')).not.toBeNull()
  })

  it('Autocomplete highlights in grey', async () => {
    render(<Autocomplete options={OPTIONS} />)
    await userEvent.type(screen.getByRole('combobox'), 'a')
    fireEvent.mouseEnter((await screen.findAllByRole('option'))[0])
    const [first] = screen.getAllByRole('option')
    expect(first.className).toContain('bg-surface-panel-hover')
    expect(first.className).not.toMatch(FILL)
  })
})
