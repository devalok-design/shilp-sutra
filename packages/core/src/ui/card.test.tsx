import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect,it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { Card, CardAction, CardBleed, CardContent, CardFooter,CardHeader, CardSection } from './card'
import { StatCard } from './stat-card'

describeConformance('Card', (props) => <Card {...props}>Content</Card>, {
  variants: ['default', 'elevated', 'outline', 'flat'],
  sizes: ['sm', 'md', 'lg'],
  colors: ['default', 'accent', 'error', 'success', 'warning', 'info', 'neutral'],
})

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Content</Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('uses the variable gap model — container owns py/gap via --card-spacing/--card-gap', () => {
    const { container } = render(
      <Card>
        <CardHeader>Header</CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    )
    expect(container.firstChild).toHaveClass(
      'flex',
      'flex-col',
      'py-(--card-spacing)',
      'gap-(--card-gap)',
    )
  })

  it('resets first/last child margins on CardContent (gap-model leak guard)', () => {
    render(
      <Card>
        <CardContent>Body</CardContent>
      </Card>,
    )
    const content = screen.getByText('Body').closest('div')!
    expect(content).toHaveClass('[&>:first-child]:mt-0', '[&>:last-child]:mb-0')
  })

  describe('size', () => {
    it('defaults to md — assigns the 20px/12px variable pair; slots read the variable', () => {
      const { container } = render(
        <Card>
          <CardHeader>Header</CardHeader>
          <CardContent>Body</CardContent>
          <CardFooter>Footer</CardFooter>
        </Card>,
      )
      expect(container.firstChild).toHaveClass(
        '[--card-spacing:var(--spacing-ds-05b)]',
        '[--card-gap:var(--spacing-ds-04)]',
      )
      expect(screen.getByText('Header').closest('div')!).toHaveClass('px-(--card-spacing)')
      expect(screen.getByText('Body').closest('div')!).toHaveClass('px-(--card-spacing)')
      expect(screen.getByText('Footer').closest('div')!).toHaveClass('px-(--card-spacing)')
    })

    it('applies sm — 16px/8px variable pair', () => {
      const { container } = render(<Card size="sm">Content</Card>)
      expect(container.firstChild).toHaveClass(
        '[--card-spacing:var(--spacing-ds-05)]',
        '[--card-gap:var(--spacing-ds-03)]',
      )
    })

    it('applies lg — 24px/16px variable pair', () => {
      const { container } = render(<Card size="lg">Content</Card>)
      expect(container.firstChild).toHaveClass(
        '[--card-spacing:var(--spacing-ds-06)]',
        '[--card-gap:var(--spacing-ds-05)]',
      )
    })
  })

  describe('orientation', () => {
    it('horizontal drops the container py/gap and lays out as a row', () => {
      const { container } = render(
        <Card orientation="horizontal">
          <CardSection>
            <CardHeader>Header</CardHeader>
          </CardSection>
        </Card>,
      )
      expect(container.firstChild).toHaveClass('flex-row', 'items-stretch')
      expect(container.firstChild).not.toHaveClass('py-(--card-spacing)', 'gap-(--card-gap)')
    })

    it('CardSection re-establishes the vertical rhythm from the same variables', () => {
      render(
        <Card orientation="horizontal">
          <CardSection data-testid="section">
            <CardHeader>Header</CardHeader>
          </CardSection>
        </Card>,
      )
      expect(screen.getByTestId('section')).toHaveClass(
        'flex-col',
        'py-(--card-spacing)',
        'gap-(--card-gap)',
        'min-w-0',
        'flex-1',
      )
    })
  })

  describe('CardBleed', () => {
    it('defaults to side="x" — negates the slot inset', () => {
      render(
        <Card>
          <CardContent>
            <CardBleed data-testid="bleed">band</CardBleed>
          </CardContent>
        </Card>,
      )
      expect(screen.getByTestId('bleed')).toHaveClass('-mx-(--card-spacing)')
    })

    it('side="top" negates the container edge and inherits the top radius', () => {
      render(
        <Card>
          <CardBleed data-testid="bleed" side="top">
            media
          </CardBleed>
        </Card>,
      )
      expect(screen.getByTestId('bleed')).toHaveClass(
        '-mt-(--card-spacing)',
        'rounded-t-surface',
        'overflow-hidden',
      )
    })

    it('side="bottom" negates the bottom edge with the bottom radius', () => {
      render(
        <Card>
          <CardBleed data-testid="bleed" side="bottom">
            band
          </CardBleed>
        </Card>,
      )
      expect(screen.getByTestId('bleed')).toHaveClass(
        '-mb-(--card-spacing)',
        'rounded-b-surface',
      )
    })
  })

  describe('CardAction', () => {
    it('renders its children', () => {
      render(
        <Card>
          <CardAction>
            <button type="button">More</button>
          </CardAction>
        </Card>,
      )
      expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument()
    })

    it('positions top-right by default with the variable inset', () => {
      render(
        <Card>
          <CardAction data-testid="action">x</CardAction>
        </Card>,
      )
      expect(screen.getByTestId('action')).toHaveClass(
        'absolute',
        'top-(--card-spacing)',
        'right-(--card-spacing)',
      )
    })

    it('honors placement — inset tracks the variable at every size', () => {
      render(
        <Card size="lg">
          <CardAction data-testid="action" placement="bottom-right">
            x
          </CardAction>
        </Card>,
      )
      expect(screen.getByTestId('action')).toHaveClass(
        'bottom-(--card-spacing)',
        'right-(--card-spacing)',
      )
    })

    it('applies the tuck offset when set', () => {
      render(
        <Card>
          <CardAction data-testid="action" tuck>
            x
          </CardAction>
        </Card>,
      )
      expect(screen.getByTestId('action')).toHaveClass('-m-ds-02')
    })
  })
})

describe('Card interactive', () => {
  it('does not move on hover; the hover is tonal', async () => {
    const user = userEvent.setup()
    render(
      <Card interactive data-testid="card">
        <CardContent>Open project</CardContent>
      </Card>,
    )
    const card = screen.getByTestId('card')
    await user.hover(card)
    // Give a spring time to start if one were wired to hover.
    await new Promise((r) => setTimeout(r, 300))
    expect(card.style.transform).not.toMatch(/translateY/)
    expect(card).toHaveClass('hover:bg-surface-panel-hover')
  })

  it('is not a Tab stop without a handler, so a card in a link adds no second stop', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Card interactive><CardContent>Plain</CardContent></Card>
        <a href="#project">
          <Card interactive><CardContent>Project</CardContent></Card>
        </a>
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(screen.getByRole('link', { name: 'Project' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('with onClick is a button that Enter and Space press', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { container } = render(
      <Card interactive onClick={onClick}><CardContent>Open project</CardContent></Card>,
    )
    await user.tab()
    expect(screen.getByRole('button', { name: 'Open project' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
    await user.click(screen.getByText('Open project'))
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('with onClick and a control inside: no button role, and keys on the control stay there', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const onEdit = vi.fn()
    const { container } = render(
      <Card interactive onClick={onClick} data-testid="card">
        <CardContent>
          Team
          <button type="button" onClick={(e) => { e.stopPropagation(); onEdit() }}>Edit</button>
        </CardContent>
      </Card>,
    )
    const card = screen.getByTestId('card')
    expect(card).not.toHaveAttribute('role')
    await user.tab()
    expect(card).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
    await user.tab()
    await user.keyboard('{Enter} ')
    expect(onEdit).toHaveBeenCalledTimes(2)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(await axe(container)).toHaveNoViolations()
  })

  // The control appears without the card rendering again, so only the DOM shows it.
  it('drops and restores the button role when a child adds or removes a control by itself', async () => {
    const user = userEvent.setup()
    function Row() {
      const [editing, setEditing] = useState(false)
      return (
        <div onDoubleClick={() => setEditing((v) => !v)}>
          Team {editing && <input aria-label="Name" />}
        </div>
      )
    }
    render(<Card interactive onClick={() => {}} data-testid="card"><Row /></Card>)
    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('role', 'button')
    await user.dblClick(screen.getByText('Team'))
    await waitFor(() => expect(card).not.toHaveAttribute('role'))
    await user.dblClick(screen.getByText('Team'))
    await waitFor(() => expect(card).toHaveAttribute('role', 'button'))
  })

  it('inside another clickable Card, the inner one is the button', () => {
    render(
      <Card interactive onClick={() => {}} data-testid="outer">
        <Card interactive onClick={() => {}} data-testid="inner">Open task</Card>
      </Card>,
    )
    expect(screen.getByTestId('outer')).not.toHaveAttribute('role')
    expect(screen.getByTestId('inner')).toHaveAttribute('role', 'button')
  })

  it('is not a button inside one that the app made with role="button"', () => {
    render(
      <Card interactive role="button" onClick={() => {}}>
        <Card interactive onClick={() => {}} data-testid="inner">Open task</Card>
      </Card>,
    )
    expect(screen.getByTestId('inner')).not.toHaveAttribute('role')
  })

  it('drops the button role when an element inside becomes editable in place', async () => {
    const user = userEvent.setup()
    function Title() {
      const [editing, setEditing] = useState(false)
      return (
        <div contentEditable={editing} suppressContentEditableWarning onDoubleClick={() => setEditing(true)}>
          Team
        </div>
      )
    }
    render(<Card interactive onClick={() => {}} data-testid="card"><Title /></Card>)
    expect(screen.getByTestId('card')).toHaveAttribute('role', 'button')
    await user.dblClick(screen.getByText('Team'))
    await waitFor(() => expect(screen.getByTestId('card')).not.toHaveAttribute('role'))
  })

  it('counts an editable area as a control, and a hidden field as none', () => {
    render(
      <>
        <Card interactive data-testid="editable" onClick={() => {}}>
          <CardContent><div contentEditable suppressContentEditableWarning>Notes</div></CardContent>
        </Card>
        <Card interactive data-testid="hidden" onClick={() => {}}>
          <CardContent><input type="hidden" name="id" value="1" />Pick me</CardContent>
        </Card>
      </>,
    )
    expect(screen.getByTestId('editable')).not.toHaveAttribute('role')
    expect(screen.getByTestId('hidden')).toHaveAttribute('role', 'button')
  })

  it('clicks once while a key is held down', () => {
    const onClick = vi.fn()
    render(<Card interactive onClick={onClick}>Open</Card>)
    const card = screen.getByRole('button', { name: 'Open' })
    fireEvent.keyDown(card, { key: ' ' })
    fireEvent.keyDown(card, { key: ' ', repeat: true })
    fireEvent.keyDown(card, { key: 'Enter', repeat: true })
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("keeps a caller's own role, tabIndex and onKeyDown", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const open = vi.fn()
    render(
      <>
        <Card
          interactive
          role="link"
          tabIndex={0}
          onClick={onClick}
          onKeyDown={(e) => { if (e.key === 'Enter') open() }}
        >
          <CardContent>Own keys</CardContent>
        </Card>
        <StatCard label="Revenue" value="10" onClick={onClick} />
      </>,
    )
    await user.tab()
    expect(screen.getByRole('link', { name: 'Own keys' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(open).toHaveBeenCalledTimes(1)
    expect(onClick).not.toHaveBeenCalled()
    await user.tab()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
