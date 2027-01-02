import { render, screen } from '@testing-library/react'
import * as React from 'react'
import { describe, expect,it } from 'vitest'

import { describeConformance } from '../test-utils/conformance'
import { LinkProvider } from '../ui/lib/link-context'
import { PageHeader } from './page-header'

describeConformance(
  'PageHeader',
  (props) => <PageHeader title="Dashboard" {...props} />,
)

describe('PageHeader', () => {
  it('renders the title', () => {
    render(<PageHeader title="Dashboard" />)
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('renders subtitle when provided', () => {
    render(<PageHeader title="Settings" subtitle="Manage your preferences" />)
    expect(screen.getByText('Manage your preferences')).toBeInTheDocument()
  })

  it('renders breadcrumbs navigation', () => {
    render(
      <PageHeader
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Projects', href: '/projects' },
          { label: 'Current' },
        ]}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toBeInTheDocument()
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Projects')).toBeInTheDocument()
    // "Current" appears as both a breadcrumb span and as the resolved h1 title
    expect(screen.getAllByText('Current').length).toBe(2)
  })

  it('renders breadcrumb links as anchor tags', () => {
    render(
      <PageHeader
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Current' },
        ]}
      />,
    )
    const link = screen.getByText('Home')
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', '/')
  })

  it('renders breadcrumb links with the link component from LinkProvider', () => {
    const RouterLink = React.forwardRef<
      HTMLAnchorElement,
      React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
    >(({ children, ...props }, ref) => (
      <a ref={ref} data-router-link="" {...props}>
        {children}
      </a>
    ))
    RouterLink.displayName = 'RouterLink'
    render(
      <LinkProvider component={RouterLink}>
        <PageHeader breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Current' }]} />
      </LinkProvider>,
    )
    const link = screen.getByRole('link', { name: 'Home' })
    expect(link).toHaveAttribute('data-router-link')
    expect(link).toHaveAttribute('href', '/')
    // The breadcrumb's own styling still applies.
    expect(link).toHaveClass('truncate')
  })

  it('uses last breadcrumb as title when title is not provided', () => {
    render(
      <PageHeader
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'My Page' },
        ]}
      />,
    )
    expect(screen.getByRole('heading', { name: 'My Page' })).toBeInTheDocument()
  })

  it('renders actions slot', () => {
    render(
      <PageHeader title="Page" actions={<button>Create</button>} />,
    )
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
  })

  it('lets the actions cluster wrap instead of overflowing on narrow viewports', () => {
    render(
      <PageHeader
        title="Pay period"
        actions={
          <>
            <button>Axis file</button>
            <button>NEFT file</button>
            <button>Record box paid</button>
          </>
        }
      />,
    )
    // The actions slot must wrap (not shrink-0) so multiple buttons drop to
    // their own line instead of forcing horizontal overflow (#133).
    const actionsSlot = screen.getByRole('button', { name: 'Axis file' })
      .parentElement as HTMLElement
    expect(actionsSlot).toHaveClass('flex-wrap')
    expect(actionsSlot).not.toHaveClass('shrink-0')
  })

  it('merges custom className', () => {
    const { container } = render(<PageHeader title="Test" className="my-header" />)
    expect(container.firstElementChild).toHaveClass('my-header')
  })

  it('applies titleClassName to the heading', () => {
    render(<PageHeader title="Styled" titleClassName="text-red-500" />)
    expect(screen.getByRole('heading', { name: 'Styled' })).toHaveClass('text-red-500')
  })

  it('explicit title takes precedence over breadcrumb-derived title', () => {
    render(
      <PageHeader
        title="Custom Title"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Dashboard' }]}
      />,
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Custom Title')
  })

  it('shows a note under the title, never cut', () => {
    render(<PageHeader title="Studio facts" note={<><strong>Personal.</strong> Keep the mark.</>} />)
    const note = screen.getByText(/Keep the mark/)
    expect(note.tagName).toBe('P')
    expect(note.className).not.toContain('line-clamp')
    expect(screen.getByText('Personal.').tagName).toBe('STRONG')
  })

  it('without a note the title row stands on its own', () => {
    const { container } = render(<PageHeader title="Studio facts" note="" />)
    expect(container.querySelector('h1')?.parentElement?.parentElement?.parentElement).toBe(container.firstElementChild)
    expect(container.querySelector('p')).toBeNull()
  })
})
