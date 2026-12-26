import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { ColorInput } from './color-input'

describeConformance(
  'ColorInput',
  (props) => <ColorInput value="#d33163" {...props} />,
)

describe('ColorInput inline label contrast', () => {
  // WCAG relative luminance + contrast ratio, for the test's own check.
  const lum = (r: number, g: number, b: number) => {
    const c = [r, g, b].map((v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  }
  const parse = (css: string) => css.match(/[\d.]+/g)!.map(Number)
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

  // Blue and Amber are presets; the two greys sit where 0.8-alpha black fails.
  it.each(['#1479B0', '#DF911A', '#308639', '#787D78', '#4B7D87'])(
    'label on %s reaches 4.5:1',
    async (bg) => {
      render(<ColorInput value={bg} variant="inline" />)
      const button = screen.getByRole('button')
      const [br, bgG, bb] = hex(bg)
      // motion animates in from transparent; wait until the swatch settles.
      await waitFor(
        () => expect(button.style.backgroundColor).toBe(`rgb(${br}, ${bgG}, ${bb})`),
        { timeout: 3000 },
      )
      const [r, g, b, a = 1] = parse(button.style.color)
      // Composite the (possibly translucent) text colour over the swatch.
      const fg = lum(r * a + br * (1 - a), g * a + bgG * (1 - a), b * a + bb * (1 - a))
      const back = lum(br, bgG, bb)
      const ratio = (Math.max(fg, back) + 0.05) / (Math.min(fg, back) + 0.05)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    },
  )
})

describe('ColorInput', () => {
  it('renders trigger with color value', () => {
    render(<ColorInput value="#d33163" />)
    expect(screen.getByText('#D33163')).toBeInTheDocument()
  })

  it('renders trigger with aria-label', () => {
    render(<ColorInput value="#d33163" />)
    expect(screen.getByRole('button', { name: /Color picker: #d33163/i })).toBeInTheDocument()
  })

  it('opens popover on click', async () => {
    const user = userEvent.setup()
    render(<ColorInput value="#ff0000" />)
    await user.click(screen.getByRole('button'))
    // Format switcher buttons appear when popover opens
    expect(await screen.findByText('hex')).toBeInTheDocument()
    expect(screen.getByText('rgb')).toBeInTheDocument()
    expect(screen.getByText('hsl')).toBeInTheDocument()
  })

  it('displays preset color swatches', async () => {
    const user = userEvent.setup()
    render(<ColorInput value="#000000" />)
    await user.click(screen.getByRole('button'))
    // Default presets include named colors
    expect(await screen.findByLabelText(/Red/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Blue/i)).toBeInTheDocument()
  })

  it('hides presets when presets={false}', async () => {
    const user = userEvent.setup()
    render(<ColorInput value="#000000" presets={false} />)
    await user.click(screen.getByRole('button'))
    await screen.findByText('hex')
    expect(screen.queryByLabelText(/Red/i)).not.toBeInTheDocument()
  })

  it('fires onChange when preset is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ColorInput value="#000000" onChange={onChange} />)
    await user.click(screen.getByRole('button'))
    const redPreset = await screen.findByLabelText(/Red/i)
    await user.click(redPreset)
    expect(onChange).toHaveBeenCalledWith('#c53637')
  })

  it('switches to RGB format', async () => {
    const user = userEvent.setup()
    render(<ColorInput value="#ff0000" />)
    await user.click(screen.getByRole('button'))
    const rgbButton = await screen.findByText('rgb')
    await user.click(rgbButton)
    // Should show R, G, B labels
    expect(await screen.findByText('R')).toBeInTheDocument()
    expect(screen.getByText('G')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
  })

  it('switches to HSL format', async () => {
    const user = userEvent.setup()
    render(<ColorInput value="#ff0000" />)
    await user.click(screen.getByRole('button'))
    const hslButton = await screen.findByText('hsl')
    await user.click(hslButton)
    expect(await screen.findByText('H')).toBeInTheDocument()
    expect(screen.getByText('S')).toBeInTheDocument()
    expect(screen.getByText('L')).toBeInTheDocument()
  })

  it('renders disabled state', () => {
    render(<ColorInput value="#000000" disabled />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('renders inline variant', () => {
    render(<ColorInput value="#d33163" variant="inline" />)
    expect(screen.getByRole('button', { name: /Color picker/i })).toBeInTheDocument()
  })

  it('retains in-progress (<6 char) hex typing without clobbering (#142)', async () => {
    const user = userEvent.setup()
    render(<ColorInput value="#000000" />)
    await user.click(screen.getByRole('button'))
    const hexField = await screen.findByLabelText('Hex')
    await user.clear(hexField)
    await user.type(hexField, '1a')
    expect(hexField).toHaveValue('1A')
  })

  it('commits hex color once 6 chars are entered (#142)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ColorInput value="#000000" onChange={onChange} />)
    await user.click(screen.getByRole('button'))
    const hexField = await screen.findByLabelText('Hex')
    await user.clear(hexField)
    await user.type(hexField, '1a2b3c')
    expect(onChange).toHaveBeenCalledWith('#1a2b3c')
  })

  it('has no a11y violations', async () => {
    const { container } = render(<ColorInput value="#ff0000" />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
