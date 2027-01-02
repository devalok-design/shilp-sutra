import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { AvatarGroup, type AvatarUser } from './avatar-group'

const users: AvatarUser[] = [
  { name: 'Alice' },
  { name: 'Bob' },
  { name: 'Charlie' },
  { name: 'Diana' },
  { name: 'Eve' },
]

describeConformance(
  'AvatarGroup',
  (props) => <AvatarGroup users={users.slice(0, 2)} {...props} />,
  { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
)

describe('AvatarGroup', () => {
  it('renders a group with correct aria label', () => {
    render(<AvatarGroup users={users} />)
    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-label',
      '5 team members',
    )
  })

  it('displays overflow count when users exceed max', () => {
    render(<AvatarGroup users={users} max={3} />)
    expect(screen.getByText('+2')).toBeInTheDocument()
  })

  it('does not show overflow when users fit within max', () => {
    render(<AvatarGroup users={users.slice(0, 2)} max={4} />)
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument()
  })

  it('renders initials in fallback', () => {
    render(<AvatarGroup users={[{ name: 'Alice' }]} max={4} showTooltip={false} />)
    expect(screen.getByText('AL')).toBeInTheDocument()
  })

  it('calls onOverflowClick when overflow badge is clicked', async () => {
    const onClick = vi.fn()
    const { default: userEvent } = await import('@testing-library/user-event')
    const user = userEvent.setup()
    render(<AvatarGroup users={users} max={3} onOverflowClick={onClick} />)
    await user.click(screen.getByText('+2'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('names each avatar with its visible initials plus the full name (WCAG 2.5.3)', async () => {
    const { container } = render(
      <AvatarGroup users={[{ name: 'Alice Smith' }]} max={4} showTooltip={false} />,
    )
    const button = screen.getByRole('button', { name: 'AS Alice Smith' })
    expect(button).not.toHaveAttribute('aria-label')
    const results = await axe(container, {
      rules: { 'label-content-name-mismatch': { enabled: true } },
    })
    expect(results).toHaveNoViolations()
  })

  it('keeps aria-label on avatars drawn by renderAvatar', () => {
    render(
      <AvatarGroup
        users={[{ name: 'Custom' }]}
        max={4}
        showTooltip={false}
        renderAvatar={() => <div />}
      />,
    )
    expect(screen.getByRole('button', { name: 'Custom' })).toHaveAttribute('aria-label', 'Custom')
  })

  it('uses renderAvatar when provided', () => {
    render(
      <AvatarGroup
        users={[{ name: 'Custom' }]}
        max={4}
        showTooltip={false}
        renderAvatar={(user) => <div data-testid="custom">{user.name}</div>}
      />,
    )
    expect(screen.getByTestId('custom')).toHaveTextContent('Custom')
  })

  // ── Indicator ───────────────────────────────────────────────────────────

  describe('indicator', () => {
    it('renders lead indicator with bg-accent-9', () => {
      const { container } = render(
        <AvatarGroup
          users={[{ name: 'Alice', indicator: 'lead' }]}
          max={4}
          showTooltip={false}
        />,
      )
      const dot = container.querySelector('.bg-accent-9')
      expect(dot).toBeInTheDocument()
      expect(dot!.tagName).toBe('SPAN')
    })

    it('renders admin indicator with bg-warning-9', () => {
      const { container } = render(
        <AvatarGroup
          users={[{ name: 'Bob', indicator: 'admin' }]}
          max={4}
          showTooltip={false}
        />,
      )
      const dot = container.querySelector('.bg-warning-9')
      expect(dot).toBeInTheDocument()
      expect(dot!.tagName).toBe('SPAN')
    })

    it('renders custom ReactNode indicator', () => {
      render(
        <AvatarGroup
          users={[{ name: 'Charlie', indicator: <span data-testid="custom-indicator">★</span> }]}
          max={4}
          showTooltip={false}
        />,
      )
      expect(screen.getByTestId('custom-indicator')).toHaveTextContent('★')
    })

    it('does not render indicator span when undefined', () => {
      const { container } = render(
        <AvatarGroup
          users={[{ name: 'Diana' }]}
          max={4}
          showTooltip={false}
        />,
      )
      const dots = container.querySelectorAll('.ring-surface-panel')
      // The indicator span has ring-1 ring-surface-panel; no such element should exist
      // when indicator is undefined
      const indicatorSpans = Array.from(dots).filter(
        (el) => el.tagName === 'SPAN' && el.classList.contains('rounded-pill') && el.classList.contains('h-2'),
      )
      expect(indicatorSpans).toHaveLength(0)
    })

    it('does not render indicator in renderAvatar path', () => {
      const { container } = render(
        <AvatarGroup
          users={[{ name: 'Eve', indicator: 'lead' }]}
          max={4}
          showTooltip={false}
          renderAvatar={(user) => <div data-testid="custom">{user.name}</div>}
        />,
      )
      expect(container.querySelector('.bg-accent-9')).not.toBeInTheDocument()
    })
  })

  describe('border', () => {
    it('renders border-surface-panel by default', () => {
      const { container } = render(
        <AvatarGroup users={users.slice(0, 2)} showTooltip={false} />,
      )
      const avatars = container.querySelectorAll('[data-slot="avatar-fallback"]')
      const avatarWrapper = avatars[0].closest('span')!.parentElement!
      expect(avatarWrapper.className).toContain('border-surface-panel')
    })

    it('renders border-surface-base when borderColor="surface-base"', () => {
      const { container } = render(
        <AvatarGroup
          users={users.slice(0, 2)}
          borderColor="surface-base"
          showTooltip={false}
        />,
      )
      const avatars = container.querySelectorAll('[data-slot="avatar-fallback"]')
      const avatarWrapper = avatars[0].closest('span')!.parentElement!
      expect(avatarWrapper.className).toContain('border-surface-base')
    })
  })

  describe('ring property', () => {
    it('renders ring class per user', () => {
      const usersWithRings: AvatarUser[] = [
        { name: 'Lead User', ring: 'lead' },
        { name: 'Admin User', ring: 'admin' },
      ]
      const { container } = render(
        <AvatarGroup users={usersWithRings} showTooltip={false} />,
      )
      expect(container.querySelector('.ring-accent-6')).toBeInTheDocument()
      expect(container.querySelector('.ring-warning-6')).toBeInTheDocument()
    })
  })
})
