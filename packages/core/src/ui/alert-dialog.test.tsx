import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionGlobalConfig } from 'framer-motion'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'
import { Button } from './button'

function renderAlertDialog(props?: { onAction?: () => void; onCancel?: () => void }) {
  return render(
    <AlertDialog>
      <AlertDialogTrigger>Delete item</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={props?.onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={props?.onAction}>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>,
  )
}

describe('AlertDialog', () => {
  it('renders the trigger button', () => {
    renderAlertDialog()
    expect(screen.getByRole('button', { name: 'Delete item' })).toBeInTheDocument()
  })

  it('does not show content when closed', () => {
    renderAlertDialog()
    expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument()
  })

  it('opens on trigger click and shows content', async () => {
    const user = userEvent.setup()
    renderAlertDialog()
    await user.click(screen.getByRole('button', { name: 'Delete item' }))
    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument()
  })

  it('shows action and cancel buttons when open', async () => {
    const user = userEvent.setup()
    renderAlertDialog()
    await user.click(screen.getByRole('button', { name: 'Delete item' }))
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  })

  it('calls action handler and closes on action click', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    renderAlertDialog({ onAction })
    await user.click(screen.getByRole('button', { name: 'Delete item' }))
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onAction).toHaveBeenCalledOnce()
  })

  it('cancel button invokes cancel handler', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    renderAlertDialog({ onCancel })
    await user.click(screen.getByRole('button', { name: 'Delete item' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('supports controlled open state', () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Controlled</AlertDialogTitle>
          <AlertDialogDescription>Controlled desc</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
    )
    expect(screen.getByText('Controlled')).toBeInTheDocument()
  })

  it('merges className on content', async () => {
    const user = userEvent.setup()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent className="custom-alert-dialog">
          <AlertDialogTitle>Title</AlertDialogTitle>
          <AlertDialogDescription>Desc</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByText('Title').closest('[class*="custom-alert-dialog"]')).toBeInTheDocument()
  })

  it('asChild Action and Cancel leave the wrapped Button its own styling', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete?</AlertDialogTitle>
          <AlertDialogDescription>Gone for good.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="soft" color="neutral">Keep</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild onClick={onAction}>
              <Button color="error">Delete</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))

    const cancel = screen.getByRole('button', { name: 'Keep' })
    const action = screen.getByRole('button', { name: 'Delete' })
    // The slots' own recipes would otherwise win the tailwind-merge.
    expect(cancel.className).not.toContain('border-surface-border-interactive')
    expect(cancel.className).not.toContain('bg-transparent')
    expect(action.className).not.toContain('bg-accent-9')
    expect(action).toHaveAttribute('data-palette', 'error')

    // Still wired to close the dialog.
    await user.click(action)
    expect(onAction).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })

  it('asChild still merges a className passed to the slot', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogTitle>T</AlertDialogTitle>
          <AlertDialogDescription>D</AlertDialogDescription>
          <AlertDialogAction asChild className="extra-class">
            <Button>Go</Button>
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    )
    expect(screen.getByRole('button', { name: 'Go' }).className).toContain('extra-class')
  })

  it('has no axe violations when open', async () => {
    const user = userEvent.setup()
    const { container } = renderAlertDialog()
    await user.click(screen.getByRole('button', { name: 'Delete item' }))
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

it('AlertDialog with plain buttons instead of AlertDialogCancel takes, traps and returns focus', async () => {
  const user = userEvent.setup()
  function Demo() {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>Opener</button>
        <button type="button">Behind</button>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogContent>
            <AlertDialogTitle>Leave?</AlertDialogTitle>
            <AlertDialogDescription>Changes are lost.</AlertDialogDescription>
            <Button onClick={() => setOpen(false)}>Stay</Button>
            <Button>Leave</Button>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
  }
  render(<Demo />)
  screen.getByRole('button', { name: 'Opener' }).focus()
  await user.keyboard('{Enter}')
  // Not the first button: it may be the destructive one, and the key that opened
  // the dialog may still be repeating.
  await waitFor(() => expect(screen.getByRole('alertdialog')).toHaveFocus())
  await user.tab()
  expect(screen.getByRole('button', { name: 'Stay' })).toHaveFocus()
  await user.tab()
  expect(screen.getByRole('button', { name: 'Leave' })).toHaveFocus()
  await user.tab()
  expect(screen.getByRole('button', { name: 'Stay' })).toHaveFocus()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Opener' })).toHaveFocus())
})

describe('turning a phone while the question is open', () => {
  const width = window.innerWidth
  let turned: (() => void)[] = []

  beforeEach(() => {
    turned = []
    MotionGlobalConfig.skipAnimations = true
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (media) =>
        ({
          matches: false,
          media,
          addEventListener: (_: string, fn: () => void) => turned.push(fn),
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
        }) as unknown as MediaQueryList,
    )
  })
  afterEach(() => {
    MotionGlobalConfig.skipAnimations = false
    vi.restoreAllMocks()
    window.innerWidth = width
  })

  const turnTo = (px: number) =>
    act(() => {
      window.innerWidth = px
      turned.forEach((fn) => fn())
    })

  it('puts the panel back on the screen, and centres it again', async () => {
    window.innerWidth = 844
    renderAlertDialog()
    await userEvent.click(screen.getByText('Delete item'))
    const dialog = screen.getByRole('alertdialog')
    await waitFor(() => expect(dialog.style.transform).toContain('translateX(-50%)'))

    turnTo(390)
    await waitFor(() => expect(dialog.style.transform).not.toContain('-50%'))

    turnTo(844)
    await waitFor(() => expect(dialog.style.transform).toContain('translateX(-50%)'))
  })
})
