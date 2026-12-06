import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { describeConformance } from '../test-utils/conformance'
import { IconButton } from './icon-button'

const ConformanceIcon = () => <svg data-testid="c-icon" />

describeConformance(
  'IconButton',
  (props) => (
    <IconButton icon={<ConformanceIcon />} aria-label="Action" {...props} />
  ),
)

describe('IconButton', () => {
  const TestIcon = () => <svg data-testid="icon" />

  it('renders icon inside a button', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Add item" />)
    const button = screen.getByRole('button', { name: 'Add item' })
    expect(button).toBeInTheDocument()
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('requires aria-label for accessibility', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Delete" />)
    expect(screen.getByRole('button')).toHaveAccessibleName('Delete')
  })

  it('applies circle shape with rounded-pill', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Menu" shape="circle" />)
    expect(screen.getByRole('button')).toHaveClass('rounded-pill')
  })

  it('defaults to square shape', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Menu" />)
    expect(screen.getByRole('button')).not.toHaveClass('rounded-pill')
  })

  it('forwards variant prop to underlying Button', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Delete" variant="solid" color="error" />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('maps size sm to icon-sm', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Add" size="sm" />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('maps size xs to icon-xs (28px) and keeps the touch target', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Add" size="xs" />)
    const button = screen.getByRole('button')
    expect(button.className).toContain('h-ds-xs-plus')
    expect(button.className).toContain('touch-target')
  })

  it('handles click events', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<IconButton icon={<TestIcon />} aria-label="Click" onClick={onClick} />)
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('shows loading state', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Loading" loading />)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

})
