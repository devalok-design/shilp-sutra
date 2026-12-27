import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { ConfirmDialog } from './confirm-dialog'

function renderDialog(
  props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {},
) {
  const onConfirm = props.onConfirm ?? vi.fn()
  const onOpenChange = props.onOpenChange ?? vi.fn()
  return {
    onConfirm,
    onOpenChange,
    ...render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete item?"
        description="This action cannot be undone."
        onConfirm={onConfirm}
        {...props}
      />,
    ),
  }
}

describe('ConfirmDialog', () => {
  it('renders title and description', () => {
    renderDialog()
    expect(screen.getByText('Delete item?')).toBeInTheDocument()
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument()
  })

  it('renders default button labels', () => {
    renderDialog()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    expect(screen.getByText('Confirm')).toBeInTheDocument()
  })

  it('renders custom button labels', () => {
    renderDialog({ confirmText: 'Yes, delete', cancelText: 'Nevermind' })
    expect(screen.getByText('Yes, delete')).toBeInTheDocument()
    expect(screen.getByText('Nevermind')).toBeInTheDocument()
  })

  it('calls onConfirm when confirm button is clicked', async () => {
    const user = userEvent.setup()
    const { onConfirm } = renderDialog()
    await user.click(screen.getByText('Confirm'))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('calls onOpenChange(false) when cancel is clicked', async () => {
    const user = userEvent.setup()
    const { onOpenChange } = renderDialog()
    await user.click(screen.getByText('Cancel'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it('shows a loading spinner and disables buttons when loading', () => {
    renderDialog({ loading: true })
    const buttons = screen.getAllByRole('button')
    buttons.forEach((btn) => {
      expect(btn).toBeDisabled()
    })
    // Confirm button is in the Button loading state (aria-busy) instead of a text swap.
    expect(buttons.some((b) => b.getAttribute('aria-busy') === 'true')).toBe(true)
  })

  it('does not render when open is false', () => {
    renderDialog({ open: false })
    expect(screen.queryByText('Delete item?')).not.toBeInTheDocument()
  })

  describe('keyboard', () => {
    function Demo({ loading }: { loading?: boolean }) {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Opener</button>
          <button type="button">Behind</button>
          <ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            title="Delete item?"
            description="This action cannot be undone."
            loading={loading}
            onConfirm={() => {}}
          />
        </>
      )
    }

    it('focuses Cancel, keeps Tab inside, closes on Escape and returns focus', async () => {
      const user = userEvent.setup()
      render(<Demo />)
      screen.getByRole('button', { name: 'Opener' }).focus()
      await user.keyboard('{Enter}')
      await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus())
      expect(await axe(document.body)).toHaveNoViolations()
      await user.tab()
      expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus()
      await user.tab()
      expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
      await user.keyboard('{Escape}')
      await waitFor(() => expect(screen.getByRole('button', { name: 'Opener' })).toHaveFocus())
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })

    it('keeps focus inside while the confirm is running', async () => {
      const user = userEvent.setup()
      function Saving() {
        const [loading, setLoading] = React.useState(false)
        return (
          <>
            <button type="button">Behind</button>
            <ConfirmDialog
              open
              onOpenChange={() => {}}
              title="Delete item?"
              description="This action cannot be undone."
              loading={loading}
              onConfirm={() => setLoading(true)}
            />
          </>
        )
      }
      render(<Saving />)
      await user.click(screen.getByRole('button', { name: 'Confirm' }))
      await waitFor(() => expect(screen.getByRole('alertdialog')).toHaveFocus())
      await user.tab()
      expect(screen.getByRole('alertdialog')).toHaveFocus()
    })

    it('opened while loading, both buttons disabled: the dialog itself holds focus', async () => {
      const user = userEvent.setup()
      render(<Demo loading />)
      screen.getByRole('button', { name: 'Opener' }).focus()
      await user.keyboard('{Enter}')
      await waitFor(() => expect(screen.getByRole('alertdialog')).toHaveFocus())
      await user.tab()
      expect(screen.getByRole('alertdialog')).toHaveFocus()
    })
  })
})
