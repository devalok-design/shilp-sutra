import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

vi.mock('../ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  PopoverTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) =>
    asChild ? <>{children}</> : <span>{children}</span>,
  PopoverContent: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div data-testid="popover-content" className={className}>{children}</div>
  ),
}))

vi.mock('../ui/tooltip', () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) =>
    asChild ? <>{children}</> : <span>{children}</span>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => (
    <span role="tooltip">{children}</span>
  ),
}))

import { type Notification,NotificationCenter } from './notification-center'

const makeNotification = (overrides: Partial<Notification> = {}): Notification => ({
  id: 'n1',
  title: 'Test notification',
  body: 'Test body',
  tier: 'INFO',
  isRead: false,
  createdAt: new Date().toISOString(),
  ...overrides,
})

describe('NotificationCenter', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <NotificationCenter notifications={[makeNotification()]} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('does not call onNavigate when getNotificationRoute is not provided', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()

    render(
      <NotificationCenter
        notifications={[
          makeNotification({
            entityType: 'TASK',
            projectId: 'proj-1',
          }),
        ]}
        onNavigate={onNavigate}
      />,
    )

    await user.click(screen.getByText('Test notification'))
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('calls onNavigate with the path returned by getNotificationRoute', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()
    const getNotificationRoute = vi.fn().mockReturnValue('/custom/route')

    render(
      <NotificationCenter
        notifications={[makeNotification()]}
        onNavigate={onNavigate}
        getNotificationRoute={getNotificationRoute}
      />,
    )

    await user.click(screen.getByText('Test notification'))
    expect(getNotificationRoute).toHaveBeenCalled()
    expect(onNavigate).toHaveBeenCalledWith('/custom/route')
  })

  describe('footerSlot', () => {
    it('renders footer content when footerSlot is provided', () => {
      render(
        <NotificationCenter
          notifications={[]}
          footerSlot={<a href="/notifications">View all</a>}
        />,
      )
      expect(screen.getByText('View all')).toBeInTheDocument()
    })

    it('does not render footer when footerSlot is not provided', () => {
      render(<NotificationCenter notifications={[]} />)
      expect(screen.queryByText('View all')).not.toBeInTheDocument()
    })
  })

  describe('emptyState', () => {
    it('renders custom empty state when provided and notifications are empty', () => {
      render(
        <NotificationCenter
          notifications={[]}
          emptyState={<p>No unread notifications</p>}
        />,
      )
      expect(screen.getByText('No unread notifications')).toBeInTheDocument()
      expect(screen.queryByText('No notifications yet')).not.toBeInTheDocument()
    })

    it('renders default empty state when emptyState is not provided', () => {
      render(<NotificationCenter notifications={[]} />)
      expect(screen.getByText('No notifications yet')).toBeInTheDocument()
    })
  })

  describe('headerActions', () => {
    it('renders header actions alongside mark-all-read', () => {
      render(
        <NotificationCenter
          notifications={[makeNotification()]}
          onMarkAllRead={vi.fn()}
          headerActions={<button>Settings</button>}
        />,
      )
      expect(screen.getByText('Settings')).toBeInTheDocument()
      expect(screen.getByText('Mark all read')).toBeInTheDocument()
    })

    it('renders header actions even when no unread notifications', () => {
      render(
        <NotificationCenter
          notifications={[makeNotification({ isRead: true })]}
          headerActions={<button>Settings</button>}
        />,
      )
      expect(screen.getByText('Settings')).toBeInTheDocument()
    })
  })

  describe('popoverClassName', () => {
    it('merges custom className into popover content', () => {
      render(
        <NotificationCenter
          notifications={[]}
          popoverClassName="w-[500px] max-h-[600px]"
        />,
      )
      const popover = screen.getByTestId('popover-content')
      expect(popover).toHaveClass('w-[500px]')
      expect(popover).toHaveClass('max-h-[600px]')
    })
  })

  describe('onDismiss', () => {
    it('renders dismiss button when onDismiss is provided', () => {
      render(
        <NotificationCenter
          notifications={[makeNotification()]}
          onDismiss={vi.fn()}
        />,
      )
      expect(screen.getByLabelText(/dismiss notification/i)).toBeInTheDocument()
    })

    it('does not render dismiss button when onDismiss is not provided', () => {
      render(
        <NotificationCenter
          notifications={[makeNotification()]}
        />,
      )
      expect(screen.queryByLabelText(/dismiss notification/i)).not.toBeInTheDocument()
    })

    it('calls onDismiss with notification id when dismiss is clicked', async () => {
      const user = userEvent.setup()
      const onDismiss = vi.fn()
      render(
        <NotificationCenter
          notifications={[makeNotification({ id: 'n42' })]}
          onDismiss={onDismiss}
        />,
      )
      await user.click(screen.getByLabelText(/dismiss notification/i))
      expect(onDismiss).toHaveBeenCalledWith('n42')
    })

    it('does not trigger navigation when dismiss is clicked', async () => {
      const user = userEvent.setup()
      const onNavigate = vi.fn()
      const onDismiss = vi.fn()
      render(
        <NotificationCenter
          notifications={[makeNotification()]}
          onNavigate={onNavigate}
          onDismiss={onDismiss}
          getNotificationRoute={() => '/some-route'}
        />,
      )
      await user.click(screen.getByLabelText(/dismiss notification/i))
      expect(onDismiss).toHaveBeenCalled()
      expect(onNavigate).not.toHaveBeenCalled()
    })

    it('activates notification via Enter key', async () => {
      const user = userEvent.setup()
      const onNavigate = vi.fn()
      render(
        <NotificationCenter
          notifications={[makeNotification()]}
          onNavigate={onNavigate}
          getNotificationRoute={() => '/route'}
        />,
      )
      screen.getByText('Test notification').closest('[role="button"]')!.focus()
      await user.keyboard('{Enter}')
      expect(onNavigate).toHaveBeenCalledWith('/route')
    })

    it('notification row still navigates when clicked (not on dismiss)', async () => {
      const user = userEvent.setup()
      const onNavigate = vi.fn()
      render(
        <NotificationCenter
          notifications={[makeNotification()]}
          onNavigate={onNavigate}
          onDismiss={vi.fn()}
          getNotificationRoute={() => '/route'}
        />,
      )
      await user.click(screen.getByText('Test notification'))
      expect(onNavigate).toHaveBeenCalledWith('/route')
    })
  })

describe('unreadStyle', () => {
  const rowOf = (title: string) =>
    screen.getByText(title).closest('[role="button"]') as HTMLElement

  it('defaults to `recede` — read steps back rather than unread stepping forward', () => {
    render(<NotificationCenter notifications={[makeNotification()]} />)
    const cls = rowOf('Test notification').className
    // Unread keeps the plain ground and carries its own hover.
    expect(cls).toContain('bg-surface-base')
    expect(cls).toContain('hover:bg-surface-panel-hover')
  })

  it('recede greys the READ row and gives it its own hover', () => {
    render(
      <NotificationCenter
        notifications={[makeNotification({ isRead: true, title: 'Read row' })]}
      />,
    )
    const cls = rowOf('Read row').className
    expect(cls).toContain('bg-neutral-2')
    expect(cls).toContain('hover:bg-surface-panel-active')
  })

  it('every row carries a divider, whatever the style', () => {
    render(
      <NotificationCenter
        notifications={[
          makeNotification({ id: 'a', title: 'First row' }),
          makeNotification({ id: 'b', title: 'Second row' }),
        ]}
      />,
    )
    const first = rowOf('First row')
    const second = rowOf('Second row')
    expect(first.className).toContain('border-b')
    expect(first.className).not.toContain('last:border-b-0')
    expect(first.parentElement).not.toBe(second.parentElement)
    expect(first.parentElement!.className).toContain('[&:last-child>*]:border-b-0')
    expect(first.parentElement!.nextElementSibling).toBe(second.parentElement)
  })

  // A shared ungated `hover:bg-*` is (0,2,0) and a resting background is
  // (0,1,0), so a shared hover would beat the grey of a read row.
  it.each(['recede', 'tint', 'strong', 'none'] as const)(
    '%s: every state owns its own hover, so nothing shares an ungated one',
    (style) => {
      const { unmount } = render(
        <NotificationCenter
          notifications={[makeNotification({ title: `Unread ${style}` })]}
          unreadStyle={style}
        />,
      )
      expect(rowOf(`Unread ${style}`).className).toMatch(/hover:bg-/)
      unmount()

      render(
        <NotificationCenter
          notifications={[makeNotification({ isRead: true, title: `Read ${style}` })]}
          unreadStyle={style}
        />,
      )
      expect(rowOf(`Read ${style}`).className).toMatch(/hover:bg-/)
    },
  )

  // State is a small mark (dot, bold title), never a coloured row.
  it.each(['recede', 'tint', 'strong', 'none'] as const)(
    '%s: no row has a coloured background, at rest or on hover',
    (style) => {
      for (const isRead of [false, true]) {
        const { unmount } = render(
          <NotificationCenter notifications={[makeNotification({ isRead })]} unreadStyle={style} />,
        )
        expect(rowOf('Test notification').className).not.toMatch(
          /bg-(accent|info|success|warning|error)-/,
        )
        unmount()
      }
    },
  )

  it('the tier dot carries the state', () => {
    const { container } = render(
      <NotificationCenter notifications={[makeNotification()]} unreadStyle="none" />,
    )
    // unread -> full opacity; the read case dims the same dot to 20%
    expect(container.querySelector('.opacity-100')).toBeInTheDocument()
  })
})
})

it('takes its days and groups from timeZone', () => {
  vi.useFakeTimers()
  try {
    // 06:00 on the 13th in India; still the 12th in New York.
    vi.setSystemTime(new Date('2026-04-13T00:30:00Z'))
    const notifications = [
      makeNotification({ id: 'a', createdAt: '2026-04-12T17:00:00Z' }),
      makeNotification({ id: 'b', createdAt: '2026-04-01T20:00:00Z' }),
    ]
    const { rerender } = render(<NotificationCenter notifications={notifications} timeZone="Asia/Kolkata" />)
    expect(screen.getByText('Yesterday')).toBeInTheDocument()
    expect(screen.getByText('2 Apr')).toBeInTheDocument()
    rerender(<NotificationCenter notifications={notifications} timeZone="America/New_York" />)
    expect(screen.getByText('Today')).toBeInTheDocument()
    expect(screen.getByText('1 Apr')).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})
