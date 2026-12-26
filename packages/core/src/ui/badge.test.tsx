import { IconPlus } from '@tabler/icons-react'
import { fireEvent,render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { Badge } from './badge'
import { BadgeGroup } from './badge-group'
import { BadgeIndicator } from './badge-indicator'
import { Icon } from './icon'

describeConformance('Badge', (props) => <Badge {...props}>Active</Badge>, {
  variants: ['subtle', 'solid', 'outline', 'soft'],
  sizes: ['xs', 'sm', 'md', 'lg'],
})

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge>Active</Badge>)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('renders startIcon', () => {
    render(<Badge startIcon={<Icon icon={IconPlus} />}>Test</Badge>)
    const svg = document.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('renders dot indicator', () => {
    const { container } = render(<Badge dot>Test</Badge>)
    // dot renders two spans (pulse + dot)
    const dots = container.querySelectorAll('.rounded-pill.bg-current')
    expect(dots.length).toBeGreaterThanOrEqual(1)
  })

  it('onDismiss renders dismiss button', () => {
    const dismiss = vi.fn()
    render(<Badge onDismiss={dismiss}>Test</Badge>)
    const btn = screen.getByRole('button', { name: /remove/i })
    fireEvent.click(btn)
    expect(dismiss).toHaveBeenCalledOnce()
  })

  it('onClick renders as button', () => {
    const click = vi.fn()
    render(<Badge onClick={click}>Test</Badge>)
    const btn = screen.getByRole('button')
    fireEvent.click(btn)
    expect(click).toHaveBeenCalledOnce()
  })

  describe('onClick + onDismiss', () => {
    it('renders two sibling buttons, never one inside the other', () => {
      render(<Badge onClick={() => {}} onDismiss={() => {}}>Test</Badge>)
      const main = screen.getByRole('button', { name: 'Test' })
      const remove = screen.getByRole('button', { name: 'Remove Test' })
      expect(main.contains(remove)).toBe(false)
      expect(remove.parentElement?.closest('button, [role="button"]')).toBeNull()
      expect(main.parentElement?.closest('button, [role="button"]')).toBeNull()
    })

    it('passes axe nested-interactive', async () => {
      const { container } = render(
        <Badge onClick={() => {}} onDismiss={() => {}} selected>
          Test
        </Badge>,
      )
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('click and dismiss each fire once, by mouse', async () => {
      const user = userEvent.setup()
      const click = vi.fn()
      const dismiss = vi.fn()
      render(<Badge onClick={click} onDismiss={dismiss}>Test</Badge>)
      await user.click(screen.getByRole('button', { name: 'Test' }))
      expect(click).toHaveBeenCalledOnce()
      expect(dismiss).not.toHaveBeenCalled()
      await user.click(screen.getByRole('button', { name: 'Remove Test' }))
      expect(dismiss).toHaveBeenCalledOnce()
      expect(click).toHaveBeenCalledOnce()
    })

    it('click and dismiss each fire once, by keyboard (two Tab stops)', async () => {
      const user = userEvent.setup()
      const click = vi.fn()
      const dismiss = vi.fn()
      render(<Badge onClick={click} onDismiss={dismiss}>Test</Badge>)
      await user.tab()
      expect(screen.getByRole('button', { name: 'Test' })).toHaveFocus()
      await user.keyboard('{Enter}')
      await user.keyboard(' ')
      expect(click).toHaveBeenCalledTimes(2)
      await user.tab()
      expect(screen.getByRole('button', { name: 'Remove Test' })).toHaveFocus()
      await user.keyboard('{Enter}')
      expect(dismiss).toHaveBeenCalledOnce()
      expect(click).toHaveBeenCalledTimes(2)
    })

    it('disabled blocks the label button', () => {
      const click = vi.fn()
      render(<Badge onClick={click} onDismiss={() => {}} disabled>Test</Badge>)
      expect(screen.getByRole('button', { name: 'Test' })).toBeDisabled()
    })
  })

  describe('selected + onClick announces on/off (aria-pressed)', () => {
    it('toggles aria-pressed with selected', () => {
      const { rerender } = render(<Badge onClick={() => {}} selected={false}>Filter</Badge>)
      expect(screen.getByRole('button', { name: 'Filter' })).toHaveAttribute('aria-pressed', 'false')
      rerender(<Badge onClick={() => {}} selected>Filter</Badge>)
      expect(screen.getByRole('button', { name: 'Filter' })).toHaveAttribute('aria-pressed', 'true')
    })

    it('also on the label button when dismissible', () => {
      render(<Badge onClick={() => {}} onDismiss={() => {}} selected>Filter</Badge>)
      expect(screen.getByRole('button', { name: 'Filter' })).toHaveAttribute('aria-pressed', 'true')
    })

    it('no aria-pressed when selected is not passed (plain clickable badge)', () => {
      render(<Badge onClick={() => {}}>Action</Badge>)
      expect(screen.getByRole('button', { name: 'Action' })).not.toHaveAttribute('aria-pressed')
    })
  })

  it('selected adds check icon when interactive', () => {
    render(<Badge selected onClick={() => {}}>Test</Badge>)
    // check icon SVG should be present (only renders when onClick + selected)
    const svgs = document.querySelectorAll('svg')
    expect(svgs.length).toBeGreaterThanOrEqual(1)
  })

  it('disabled adds opacity class', () => {
    const { container } = render(<Badge disabled>Test</Badge>)
    expect(container.firstChild?.className).toContain('opacity-')
  })

  it('maxWidth truncates', () => {
    const { container } = render(<Badge maxWidth={50}>Very long text</Badge>)
    expect(container.querySelector('.truncate')).toBeInTheDocument()
  })

  it('truncate prop enables ellipsis without maxWidth', () => {
    const { container } = render(<Badge truncate className="w-20">Very long text that overflows</Badge>)
    const truncEl = container.querySelector('.truncate')
    expect(truncEl).toBeInTheDocument()
    expect(truncEl).toHaveAttribute('title', 'Very long text that overflows')
  })

  it('circle forces square aspect', () => {
    const { container } = render(<Badge circle>3</Badge>)
    expect(container.firstChild?.className).toContain('aspect-square')
  })

})

describe('BadgeIndicator', () => {
  it('shows count', () => {
    render(<BadgeIndicator count={5}><span>icon</span></BadgeIndicator>)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('shows max overflow', () => {
    render(<BadgeIndicator count={150} max={99}><span>icon</span></BadgeIndicator>)
    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('hides when invisible', () => {
    render(<BadgeIndicator count={5} invisible><span>icon</span></BadgeIndicator>)
    expect(screen.queryByText('5')).not.toBeInTheDocument()
  })

  it('hides zero by default', () => {
    render(<BadgeIndicator count={0}><span>icon</span></BadgeIndicator>)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('shows zero when showZero', () => {
    render(<BadgeIndicator count={0} showZero><span>icon</span></BadgeIndicator>)
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})

describe('BadgeGroup', () => {
  it('shows all children when no max', () => {
    render(
      <BadgeGroup>
        <Badge>A</Badge>
        <Badge>B</Badge>
        <Badge>C</Badge>
      </BadgeGroup>
    )
    expect(screen.getByText('A')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.getByText('C')).toBeInTheDocument()
  })

  it('shows overflow when max exceeded', () => {
    render(
      <BadgeGroup max={2}>
        <Badge>A</Badge>
        <Badge>B</Badge>
        <Badge>C</Badge>
        <Badge>D</Badge>
      </BadgeGroup>
    )
    expect(screen.getByText('A')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.queryByText('C')).not.toBeInTheDocument()
    expect(screen.getByText('+2')).toBeInTheDocument()
  })
})
