import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Autocomplete } from '../ui/autocomplete'
import { Combobox } from '../ui/combobox'
import { SidebarMenuButton, SidebarMenuSubButton, SidebarProvider } from '../ui/sidebar'
import { TreeItem, TreeView } from '../ui/tree-view'
import { MemberPicker } from './member-picker'
import { MultiSelectPopover } from './multi-select-popover'

/** An accent step used as a whole-row fill, with or without a state prefix. */
const FILL = /(^|[\s:])bg-accent-\d/

const OPTIONS = [
  { value: 'a', label: 'Asha' },
  { value: 'b', label: 'Ishan' },
]

describe('picked rows have no colour fill', () => {
  it('TreeView marks the picked row, and swaps in its filled icon', () => {
    render(
      <TreeView defaultSelected={['a']} selectedMark="tick">
        <TreeItem itemId="a" label="Contracts" icon={<i data-testid="line" />} selectedIcon={<i data-testid="filled" />} />
        <TreeItem itemId="b" label="Invoices" icon={<i data-testid="other" />} selectedIcon={<i data-testid="unused" />} />
      </TreeView>,
    )
    const picked = document.querySelector('[data-tree-item="a"]')!
    expect(picked).toHaveClass('selected-mark')
    expect(picked.className).not.toMatch(FILL)
    expect(screen.getByRole('tree')).toHaveAttribute('data-selected-mark', 'tick')
    expect(screen.getByText('Contracts').closest('[data-tree-item]')).toHaveClass('selected-mark')
    expect(document.querySelector('[data-tree-item="b"]')).not.toHaveClass('selected-mark')
    expect(screen.getByTestId('filled')).toBeInTheDocument()
    expect(screen.queryByTestId('line')).toBeNull()
    expect(screen.getByTestId('other')).toBeInTheDocument()
    expect(screen.queryByTestId('unused')).toBeNull()
  })

  it('Sidebar marks and announces the current page, with or without asChild', () => {
    render(
      <SidebarProvider>
        <SidebarMenuButton isActive>Own button</SidebarMenuButton>
        <SidebarMenuButton isActive asChild>
          <a href="/tasks">Link</a>
        </SidebarMenuButton>
        <SidebarMenuSubButton isActive href="/late">
          Sub link
        </SidebarMenuSubButton>
        <SidebarMenuButton>Other</SidebarMenuButton>
      </SidebarProvider>,
    )
    expect(screen.getByRole('button', { name: 'Own button' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: 'Other' })).not.toHaveAttribute('aria-current')
    for (const name of ['Link', 'Sub link']) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('aria-current', 'page')
      expect(link).toHaveClass('data-[active=true]:selected-mark')
      expect(link.className).not.toMatch(FILL)
    }
  })

  it('MemberPicker makes a picked name heavier', async () => {
    render(
      <MemberPicker
        members={[{ id: 'a', name: 'Asha' }, { id: 'b', name: 'Ishan' }]}
        selectedIds={['a']}
        onSelect={() => {}}
      >
        <button type="button">People</button>
      </MemberPicker>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'People' }))
    expect(await screen.findByText('Asha')).toHaveClass('selected-text')
    expect(screen.getByText('Ishan')).not.toHaveClass('selected-text')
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
    expect(screen.getByText('Asha')).toHaveClass('selected-text')
    expect(screen.getByText('Ishan')).not.toHaveClass('selected-text')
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
