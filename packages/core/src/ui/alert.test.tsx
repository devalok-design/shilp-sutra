import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { describeConformance } from '../test-utils/conformance'
import { Alert } from './alert'

describeConformance('Alert', (props) => <Alert {...props}>Something happened</Alert>, {
  variants: ['subtle', 'solid', 'outline'],
  sizes: ['sm', 'md', 'lg'],
  colors: ['info', 'success', 'warning', 'error', 'neutral'],
})

describe('Alert', () => {
  it('renders with role="alert"', () => {
    render(<Alert>Something happened</Alert>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('renders children content', () => {
    render(<Alert>Something happened</Alert>)
    expect(screen.getByRole('alert')).toHaveTextContent('Something happened')
  })

  it('renders title when provided', () => {
    render(<Alert title="Heads up">Details here</Alert>)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Heads up')
    expect(alert).toHaveTextContent('Details here')
  })

  it('has no box and no fill by default', () => {
    render(<Alert color="warning" title="Heads up">Details here</Alert>)
    expect(screen.getByRole('alert').className).not.toMatch(/\b(bg|border|rounded|p)-/)
  })

  it.each(['subtle', 'solid', 'outline'] as const)('uses a filled icon (%s)', (variant) => {
    render(<Alert variant={variant} color="error">Failed</Alert>)
    expect(screen.getByRole('alert').querySelector('svg')).toHaveAttribute('fill', 'currentColor')
  })

  it.each(['4 days, and you have 2 left.', 'Published!', 'Still there?', 'She said “wait.”', 'छुट्टी कम है।'])(
    'runs the text on after a title that is a sentence: %s',
    (title) => {
      render(<Alert title={title}>The other 2 will be unpaid.</Alert>)
      expect(screen.getByText(title)).not.toHaveClass('block')
    },
  )

  it.each(['Caution', 'Version 2.0 is live', 'Wrong account'])(
    'gives a title that is a label its own line: %s',
    (title) => {
      render(<Alert title={title}>Changes take effect at once.</Alert>)
      expect(screen.getByText(title)).toHaveClass('block')
    },
  )

  it('keeps title and text apart for a screen reader', () => {
    render(<Alert title="Caution">Changes take effect at once.</Alert>)
    expect(screen.getByRole('alert').textContent).toBe('Caution Changes take effect at once.')
  })

  it('takes blocks as its text', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<Alert title="Caution"><p>First.</p><p>Second.</p></Alert>)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('shows dismiss button when with onDismiss', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()

    render(
      <Alert onDismiss={onDismiss}>
        Dismissible alert
      </Alert>,
    )

    const dismissBtn = screen.getByRole('button', { name: 'Dismiss' })
    expect(dismissBtn).toBeInTheDocument()

    await user.click(dismissBtn)
    await waitFor(() => expect(onDismiss).toHaveBeenCalledOnce())
  })

  it('does not show dismiss button when not dismissible', () => {
    render(<Alert>Non-dismissible</Alert>)
    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument()
  })
})
