import * as DialogPrimitive from '@primitives/react-dialog'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect,it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { Dialog, DialogContent, DialogDescription, DialogTitle,DialogTrigger } from './dialog'

describe('Dialog', () => {
  it('passes axe audit in open state', async () => {
    const { container } = render(
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Confirm</DialogTitle>
          <DialogDescription>Are you sure?</DialogDescription>
        </DialogContent>
      </Dialog>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('renders the trigger button', () => {
    render(
      <Dialog>
        <DialogTrigger>Open Dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    expect(screen.getByRole('button', { name: 'Open Dialog' })).toBeInTheDocument()
  })

  it('does not show content when closed', () => {
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Hidden Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    expect(screen.queryByText('Hidden Title')).not.toBeInTheDocument()
  })

  it('opens on trigger click and shows content', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog Heading</DialogTitle>
          <p>Dialog body text</p>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByText('Dialog Heading')).toBeInTheDocument()
    expect(screen.getByText('Dialog body text')).toBeInTheDocument()
  })

  it('shows a close button when open', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('closes on Escape key', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog Heading</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByText('Dialog Heading')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByText('Dialog Heading')).not.toBeInTheDocument()
    })
  })
})

describe('Dialog without a DialogTrigger: focus on close', () => {
  function Controlled({
    children,
    onClose,
    ...content
  }: React.ComponentProps<typeof DialogContent> & { onClose?: () => void }) {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Opener</button>
        <button type="button">Other</button>
        <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) onClose?.() }}>
          <DialogContent {...content}>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Text</DialogDescription>
            {children}
          </DialogContent>
        </Dialog>
      </>
    )
  }

  async function openAndEscape() {
    const user = userEvent.setup()
    screen.getByRole('button', { name: 'Opener' }).focus()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  }

  it('returns focus to what opened it', async () => {
    render(<Controlled />)
    await openAndEscape()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Opener' })).toHaveFocus())
  })

  it('returns focus when a field inside has autoFocus', async () => {
    render(<Controlled><input aria-label="Name" autoFocus /></Controlled>)
    await openAndEscape()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Opener' })).toHaveFocus())
  })

  it("lets the caller's onCloseAutoFocus choose another element", async () => {
    const onCloseAutoFocus = vi.fn((event: Event) => {
      event.preventDefault()
      screen.getByRole('button', { name: 'Other' }).focus()
    })
    render(<Controlled onCloseAutoFocus={onCloseAutoFocus} />)
    await openAndEscape()
    await waitFor(() => expect(onCloseAutoFocus).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus()
  })

  it("does not return focus when the caller's onCloseAutoFocus only prevents the default", async () => {
    const onCloseAutoFocus = vi.fn((event: Event) => event.preventDefault())
    render(<Controlled onCloseAutoFocus={onCloseAutoFocus} />)
    await openAndEscape()
    await waitFor(() => expect(onCloseAutoFocus).toHaveBeenCalledTimes(1))
    expect(document.body).toHaveFocus()
  })

  it('can be closed when focusing a field is what opens it', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    function Demo() {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <input aria-label="Client" onFocus={() => { onOpen(); setOpen(true) }} />
          {open && (
            <Dialog open onOpenChange={setOpen}>
              <DialogContent>
                <DialogTitle>Pick a client</DialogTitle>
                <DialogDescription>Text</DialogDescription>
              </DialogContent>
            </Dialog>
          )}
        </>
      )
    }
    render(<Demo />)
    await user.tab()
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('can be closed when a field opens it a moment after focus', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    function Demo() {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <input
            aria-label="Client"
            onFocus={() => setTimeout(() => { onOpen(); setOpen(true) }, 30)}
          />
          {open && (
            <Dialog open onOpenChange={setOpen}>
              <DialogContent>
                <DialogTitle>Pick a client</DialogTitle>
                <DialogDescription>Text</DialogDescription>
              </DialogContent>
            </Dialog>
          )}
        </>
      )
    }
    render(<Demo />)
    await user.tab()
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    // A real key press: Escape goes down, the dialog closes, and then Escape comes up.
    await user.keyboard('{Escape>}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await user.keyboard('{/Escape}')
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('keeps the first opener when opened again while focus is still inside', async () => {
    const user = userEvent.setup()
    function Demo() {
      const [open, setOpen] = React.useState(false)
      const [mounted, setMounted] = React.useState(true)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Row 1</button>
          <button type="button" onClick={() => setMounted(false)}>End animation</button>
          <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            {mounted && (
              <DialogPrimitive.Content forceMount>
                <DialogPrimitive.Title>Edit</DialogPrimitive.Title>
                <DialogPrimitive.Description>Text</DialogPrimitive.Description>
                <button type="button" onClick={() => setOpen(true)}>Undo close</button>
              </DialogPrimitive.Content>
            )}
          </DialogPrimitive.Root>
        </>
      )
    }
    render(<Demo />)
    act(() => screen.getByText('Row 1').focus())
    await user.keyboard('{Enter}')
    await user.keyboard('{Escape}')
    act(() => screen.getByText('Undo close').focus())
    await user.keyboard('{Enter}')
    await user.keyboard('{Escape}')
    act(() => {
      ;(document.activeElement as HTMLElement).blur()
      fireEvent.click(screen.getByText('End animation'))
    })
    await waitFor(() => expect(screen.getByText('Row 1')).toHaveFocus())
  })

  it('returns focus to the last opener when opened again while still closing', async () => {
    const user = userEvent.setup()
    // The content stays mounted after closing, as it does during the exit animation.
    function Demo() {
      const [open, setOpen] = React.useState(false)
      const [mounted, setMounted] = React.useState(true)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Row 1</button>
          <button type="button" onClick={() => setOpen(true)}>Row 2</button>
          <button type="button" onClick={() => setMounted(false)}>End animation</button>
          <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            {mounted && (
              <DialogPrimitive.Content forceMount>
                <DialogPrimitive.Title>Edit</DialogPrimitive.Title>
                <DialogPrimitive.Description>Text</DialogPrimitive.Description>
              </DialogPrimitive.Content>
            )}
          </DialogPrimitive.Root>
        </>
      )
    }
    render(<Demo />)
    act(() => screen.getByText('Row 1').focus())
    await user.keyboard('{Enter}')
    await user.keyboard('{Escape}')
    expect(screen.getByText('Edit')).toBeInTheDocument()
    act(() => screen.getByText('Row 2').focus())
    await user.keyboard('{Enter}')
    await user.keyboard('{Escape}')
    act(() => {
      ;(document.activeElement as HTMLElement).blur()
      fireEvent.click(screen.getByText('End animation'))
    })
    await waitFor(() => expect(screen.getByText('Row 2')).toHaveFocus())
  })

  it('returns focus to a field when a key pressed in it opens the dialog', async () => {
    const user = userEvent.setup()
    function Demo() {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <input aria-label="Client" onKeyDown={(e) => { if (e.key === 'F2') setOpen(true) }} />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogTitle>Pick a client</DialogTitle>
              <DialogDescription>Text</DialogDescription>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    render(<Demo />)
    await user.tab()
    await user.keyboard('{F2}')
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByLabelText('Client')).toHaveFocus())
  })

  it('leaves focus alone when the app moved it while the dialog was closing', async () => {
    const onCloseAutoFocus = vi.fn()
    render(
      <Controlled
        onCloseAutoFocus={onCloseAutoFocus}
        onClose={() => setTimeout(() => screen.getByText('Other').focus(), 0)}
      />,
    )
    await openAndEscape()
    await waitFor(() => expect(onCloseAutoFocus).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus()
  })
})

it('Dialog with a DialogTrigger returns focus to the trigger', async () => {
  const user = userEvent.setup()
  render(
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Text</DialogDescription>
      </DialogContent>
    </Dialog>,
  )
  await user.click(screen.getByRole('button', { name: 'Open' }))
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus())
})
