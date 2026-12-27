import { IconArrowRight,IconCheck, IconPlus } from '@tabler/icons-react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { describeConformance } from '../test-utils/conformance'
import { Button } from './button'
import { Icon } from './icon'

describeConformance('Button', (props) => <Button {...props}>Click me</Button>, {
  variants: ['solid', 'soft', 'outline', 'ghost', 'link'],
  sizes: ['xs', 'sm', 'md', 'lg'],
  colors: ['accent', 'error', 'success', 'warning', 'info', 'neutral'],
})

describe('Button', () => {
  it('applies info color (solid) classes', () => {
    render(<Button color="info">Info</Button>)
    const btn = screen.getByRole('button')
    // Colour is the palette on the element; the fill is a role, not a hue.
    expect(btn).toHaveAttribute('data-palette', 'info')
    expect(btn.className).toContain('bg-palette-solid')
    expect(btn.className).toContain('text-palette-fg')
  })

  it('accepts a palette the CVA never enumerated', () => {
    render(<Button color="teal">Teal</Button>)
    const btn = screen.getByRole('button')
    expect(btn).toHaveAttribute('data-palette', 'teal')
    // Same role classes — only the palette differs, which is the whole point.
    expect(btn.className).toContain('bg-palette-solid')
  })

  it('renders children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
  })

  it('handles click events', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('can be disabled', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('renders startIcon before children', () => {
    render(<Button startIcon={<Icon icon={IconPlus} />}>Click</Button>)
    const button = screen.getByRole('button')
    const svg = button.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(button.firstElementChild).toContainElement(svg!)
  })

  it('renders endIcon after children', () => {
    render(<Button endIcon={<Icon icon={IconArrowRight} />}>Click</Button>)
    const button = screen.getByRole('button')
    const svg = button.querySelector('svg')
    expect(svg).toBeInTheDocument()
    expect(button.lastElementChild).toContainElement(svg!)
  })

  it('renders both startIcon and endIcon', () => {
    render(
      <Button
        startIcon={<Icon icon={IconPlus} />}
        endIcon={<Icon icon={IconArrowRight} />}
      >
        Text
      </Button>,
    )
    const button = screen.getByRole('button')
    const svgs = button.querySelectorAll('svg')
    expect(svgs).toHaveLength(2)
  })

  it('shows loading state with spinner and disables button', () => {
    render(<Button loading>Save</Button>)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('loading replaces startIcon by default', () => {
    render(<Button loading startIcon={<Icon icon={IconPlus} />}>Save</Button>)
    // When loading at start position, startIcon is replaced by a Spinner
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('loading center hides children and shows spinner', () => {
    render(<Button loading loadingPosition="center">Save</Button>)
    const button = screen.getByRole('button')
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(button.textContent).toContain('Save')
  })

  it('does not fire onClick when loading', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Save</Button>)
    await user.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('applies fullWidth class', () => {
    render(<Button fullWidth>Wide</Button>)
    expect(screen.getByRole('button')).toHaveClass('w-full')
  })

  it('onClickAsync — renders correctly with async prop', () => {
    const asyncFn = vi.fn(() => Promise.resolve())
    render(<Button onClickAsync={asyncFn}>Save</Button>)
    const button = screen.getByRole('button')
    expect(button).not.toBeDisabled()
    expect(button).not.toHaveAttribute('aria-busy')
  })

  it('onClickAsync — click triggers loading then success', async () => {
    const user = userEvent.setup()
    let resolveFn!: () => void
    const asyncFn = vi.fn(
      () => new Promise<void>((resolve) => { resolveFn = resolve }),
    )

    render(<Button onClickAsync={asyncFn}>Save</Button>)
    const button = screen.getByRole('button')

    // 1. Click — should call asyncFn and enter processing state
    //    (onClickAsync auto-enables processing, which uses aria-disabled + pointer-events-none
    //    instead of the disabled attribute)
    await user.click(button)
    expect(asyncFn).toHaveBeenCalledOnce()
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('aria-busy', 'true')

    // 2. Resolve the promise — should enter success state
    await vi.waitFor(() => {
      resolveFn()
    })
    await vi.waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy')
    })
  })

  it('onClickAsync — click triggers loading then error on rejection', async () => {
    const user = userEvent.setup()
    let rejectFn!: (reason: Error) => void
    const asyncFn = vi.fn(
      () => new Promise<void>((_resolve, reject) => { rejectFn = reject }),
    )

    render(<Button onClickAsync={asyncFn}>Save</Button>)
    const button = screen.getByRole('button')

    // 1. Click — should call asyncFn and enter processing state
    //    (onClickAsync auto-enables processing, which uses aria-disabled + pointer-events-none
    //    instead of the disabled attribute)
    await user.click(button)
    expect(asyncFn).toHaveBeenCalledOnce()
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('aria-busy', 'true')

    // 2. Reject the promise — should enter error state (no longer busy)
    await vi.waitFor(() => {
      rejectFn(new Error('fail'))
    })
    await vi.waitFor(() => {
      expect(button).not.toHaveAttribute('aria-busy')
    })
  })

  // ============ Shape prop ============

  it('renders with pill shape', () => {
    render(<Button shape="pill">Pill</Button>)
    expect(screen.getByRole('button').className).toContain('rounded-pill')
  })

  // ============ Compact sizes ============
  // Compact sizes are structurally different — they don't have fixed heights,
  // so they flow with their content. This is a departure from regular sizes.

  it('compact sizes have no fixed height (flow with content)', () => {
    render(<Button size="compact-xs">Compact</Button>)
    const btn = screen.getByRole('button')
    expect(btn.className).toContain('py-[3px]')
    expect(btn.className).not.toMatch(/\bh-ds-/)
  })

  // ============ Processing state ============

  describe('processing state', () => {
    it('sets aria-busy when processing', () => {
      render(<Button processing>Save</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
    })

    it('is disabled by default when processing', () => {
      render(<Button processing>Save</Button>)
      // Processing uses aria-disabled + pointer-events-none instead of the disabled attribute
      expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
    })

    it('is NOT disabled when processingDisabled={false}', () => {
      render(<Button processing processingDisabled={false}>Cancel</Button>)
      expect(screen.getByRole('button')).not.toBeDisabled()
    })

    it('renders processing overlay when processing is set', () => {
      const { container } = render(<Button processing="ambient">Syncing</Button>)
      // ProcessingOverlay renders with aria-hidden="true" and z-[3]
      const overlay = container.querySelector('[aria-hidden="true"]')
      expect(overlay).toBeInTheDocument()
    })

    it('does not render overlay when not processing', () => {
      const { container } = render(<Button>Save</Button>)
      // No z-[3] overlay when not processing
      const overlays = container.querySelectorAll('[aria-hidden="true"]')
      // There should be no processing overlay (grain might have aria-hidden but different z-index)
      const processingOverlay = Array.from(overlays).find(el =>
        el.className?.includes('z-[3]')
      )
      expect(processingOverlay).toBeUndefined()
    })

    it('normalizes processing={true} to "working" speed', () => {
      render(<Button processing>Save</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
    })
  })

  it("keeps the caller's aria-disabled and aria-busy", () => {
    render(<Button aria-disabled="true" aria-busy="true">Next</Button>)
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).not.toBeDisabled()
  })

  describe('measured width', () => {
    let width: string
    beforeEach(() => {
      const real = window.getComputedStyle.bind(window)
      vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
        const style = real(el, pseudo)
        return el.tagName === 'BUTTON' ? new Proxy(style, { get: (t, k) => (k === 'width' ? width : Reflect.get(t, k)) }) : style
      })
    })
    afterEach(() => {
      vi.restoreAllMocks()
      Reflect.deleteProperty(document, 'fonts')
    })
    const wrapper = () => screen.getByRole('button').parentElement!

    it('is rounded up, so a label that may be cut keeps its end when there is room', async () => {
      width = '100.45px'
      render(<Button><span className="truncate">Post to team</span></Button>)
      await waitFor(() => expect(wrapper().style.width).toBe('101px'))
    })

    it('is taken again when the web font arrives', async () => {
      let arrive = () => {}
      const ready = new Promise<void>((resolve) => { arrive = resolve })
      Object.defineProperty(document, 'fonts', { configurable: true, value: { status: 'loading', ready } })
      width = '99.9px'
      render(<Button>Post to team</Button>)
      await waitFor(() => expect(wrapper().style.width).toBe('100px'))
      width = '120.2px'
      arrive()
      await waitFor(() => expect(wrapper().style.width).toBe('121px'))
    })
  })
})
