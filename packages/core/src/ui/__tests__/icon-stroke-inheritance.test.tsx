import { IconPlus } from '@tabler/icons-react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Button } from '../button'
import { Combobox } from '../combobox'
import { Icon } from '../icon'
import { IconProvider } from '../icon-context'
import { RadioGroup, RadioGroupItem } from '../radio'
import { SidebarProvider, SidebarTrigger } from '../sidebar'

vi.mock('../../hooks/use-mobile', () => ({ useIsMobile: () => false }))

// light stroke: sm (16px) = 1.5, md (18px) = 1.5. regular = 2.
describe('IconProvider stroke reaches the icons components draw for themselves', () => {
  it('a nested IconProvider that sets only size keeps the outer stroke', () => {
    const { container } = render(
      <IconProvider stroke="light">
        <IconProvider size="sm">
          <Icon icon={IconPlus} />
        </IconProvider>
      </IconProvider>,
    )
    const svg = container.querySelector('svg')!
    expect(svg).toHaveAttribute('width', '16')
    expect(svg).toHaveAttribute('stroke-width', '1.5')
  })

  it('a nested IconProvider still overrides what it sets', () => {
    const { container } = render(
      <IconProvider stroke="light" size="sm">
        <IconProvider stroke="bold">
          <Icon icon={IconPlus} />
        </IconProvider>
      </IconProvider>,
    )
    expect(container.querySelector('svg')).toHaveAttribute('stroke-width', '2.5')
  })

  it('Button icons follow the outer stroke', () => {
    render(
      <IconProvider stroke="light">
        <Button startIcon={<Icon icon={IconPlus} />}>Add</Button>
      </IconProvider>,
    )
    const svg = screen.getByRole('button', { name: 'Add' }).querySelector('svg')!
    expect(svg).toHaveAttribute('stroke-width', '1.5')
  })

  it('SidebarTrigger glyph follows the outer stroke', () => {
    render(
      <IconProvider stroke="light">
        <SidebarProvider>
          <SidebarTrigger />
        </SidebarProvider>
      </IconProvider>,
    )
    const svg = screen.getByRole('button', { name: 'Toggle Sidebar' }).querySelector('svg')!
    expect(svg).toHaveAttribute('stroke-width', '1.5')
  })

  it('SidebarTrigger renders its children in place of the default glyph', () => {
    render(
      <SidebarProvider>
        <SidebarTrigger>
          <Icon icon={IconPlus} label="Custom glyph" />
        </SidebarTrigger>
      </SidebarProvider>,
    )
    const trigger = screen.getByRole('button', { name: /Toggle Sidebar/ })
    expect(trigger.querySelectorAll('svg')).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'Custom glyph' })).toBeInTheDocument()
  })

  it('Combobox search glyph follows the outer stroke', () => {
    render(
      <IconProvider stroke="light">
        <Combobox options={[{ value: 'a', label: 'Apple' }]} placeholder="Pick" />
      </IconProvider>,
    )
    fireEvent.click(screen.getByRole('combobox'))
    const search = screen.getByLabelText('Search options')
    const svg = search.parentElement!.querySelector('svg')!
    expect(svg).toHaveAttribute('stroke-width', '1.5')
  })

  it('RadioGroup indicator follows the outer stroke', () => {
    render(
      <IconProvider stroke="light">
        <RadioGroup defaultValue="a" aria-label="Fruit">
          <RadioGroupItem value="a" aria-label="Apple" />
        </RadioGroup>
      </IconProvider>,
    )
    const svg = screen.getByRole('radio', { name: 'Apple' }).querySelector('svg')!
    expect(svg).toHaveAttribute('stroke-width', '1.5')
  })
})
