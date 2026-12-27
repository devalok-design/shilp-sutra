import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { MasterDetail } from './master-detail'

describe('MasterDetail', () => {
  it('renders list children', () => {
    render(
      <MasterDetail>
        <MasterDetail.List>
          <MasterDetail.ListItem>Item 1</MasterDetail.ListItem>
          <MasterDetail.ListItem>Item 2</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>
          <p>Detail content</p>
        </MasterDetail.Detail>
      </MasterDetail>,
    )
    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.getByText('Item 2')).toBeInTheDocument()
  })

  it('renders detail children', () => {
    render(
      <MasterDetail>
        <MasterDetail.List>
          <MasterDetail.ListItem>Item A</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>
          <p>Detail pane content</p>
        </MasterDetail.Detail>
      </MasterDetail>,
    )
    expect(screen.getByText('Detail pane content')).toBeInTheDocument()
  })

  it('renders ListItem with option role', () => {
    render(
      <MasterDetail>
        <MasterDetail.List>
          <MasterDetail.ListItem>Clickable</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>Detail</MasterDetail.Detail>
      </MasterDetail>,
    )
    expect(screen.getByRole('option', { name: 'Clickable' })).toBeInTheDocument()
  })

  it('marks active ListItem with data-active and aria-selected', () => {
    render(
      <MasterDetail selected="1">
        <MasterDetail.List>
          <MasterDetail.ListItem active>Active item</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>Detail</MasterDetail.Detail>
      </MasterDetail>,
    )
    const item = screen.getByRole('option', { name: 'Active item' })
    expect(item).toHaveAttribute('data-active')
    expect(item).toHaveAttribute('aria-selected', 'true')
  })

  // A picked row has a thin edge and no fill. The edge is a background image,
  // so the grey hover cannot hide it.
  it('marks the active item with an edge, not a fill', () => {
    render(
      <MasterDetail selected="1">
        <MasterDetail.List>
          <MasterDetail.ListItem active>Active item</MasterDetail.ListItem>
          <MasterDetail.ListItem>Idle item</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>Detail</MasterDetail.Detail>
      </MasterDetail>,
    )
    const active = screen.getByRole('option', { name: 'Active item' })
    const idle = screen.getByRole('option', { name: 'Idle item' })

    expect(active.className).toContain('bg-[linear-gradient(var(--color-accent-9)')
    expect(active.className).toContain('font-medium')
    expect(active.className).not.toMatch(/(^|[\s:])bg-accent-\d/)
    expect(idle.className).not.toContain('bg-[linear-gradient')

    // Both rows answer the pointer the same way.
    expect(active.className).toContain('hover:bg-surface-panel-hover')
    expect(idle.className).toContain('hover:bg-surface-panel-hover')
  })

  it('renders both list and detail in desktop mode (matchMedia returns false)', () => {
    // matchMedia is mocked to return matches:false (desktop) in test-setup
    render(
      <MasterDetail>
        <MasterDetail.List data-testid="list-pane">
          <MasterDetail.ListItem>Nav</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail data-testid="detail-pane">
          <p>Content</p>
        </MasterDetail.Detail>
      </MasterDetail>,
    )
    expect(screen.getByTestId('list-pane')).toBeInTheDocument()
    expect(screen.getByTestId('detail-pane')).toBeInTheDocument()
  })

  it('listbox has an accessible name + detail is a polite live region (a11y)', () => {
    render(
      <MasterDetail label="Projects">
        <MasterDetail.List>
          <MasterDetail.ListItem value="a">A</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>Detail</MasterDetail.Detail>
      </MasterDetail>,
    )
    expect(screen.getByRole('listbox', { name: 'Projects' })).toBeInTheDocument()
    const region = screen.getByRole('region', { name: 'Detail' })
    expect(region).toHaveAttribute('aria-live', 'polite')
  })

  it('owns selection via value/onSelect (uncontrolled) — derives active from context', async () => {
    const { default: userEvent } = await import('@testing-library/user-event')
    const onSelect = vi.fn()
    render(
      <MasterDetail defaultSelected="a" onSelect={onSelect}>
        <MasterDetail.List>
          <MasterDetail.ListItem value="a">Alpha</MasterDetail.ListItem>
          <MasterDetail.ListItem value="b">Bravo</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>d</MasterDetail.Detail>
      </MasterDetail>,
    )
    // Active derived from value === selected — no hand-wired `active` prop.
    expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'Bravo' })).toHaveAttribute('aria-selected', 'false')
    await userEvent.click(screen.getByRole('option', { name: 'Bravo' }))
    expect(onSelect).toHaveBeenCalledWith('b')
    // Uncontrolled → the component moved selection itself.
    expect(screen.getByRole('option', { name: 'Bravo' })).toHaveAttribute('aria-selected', 'true')
  })
})
