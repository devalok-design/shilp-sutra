import { render, screen } from '@testing-library/react'
import { describe, expect,it } from 'vitest'
import { axe } from 'vitest-axe'

import { describeConformance } from '../test-utils/conformance'
import { FormField, FormHelperText } from './form'
import { Label } from './label'
import { Slider } from './slider'

describeConformance(
  'Slider',
  (props) => <Slider aria-label="Volume" defaultValue={[50]} {...props} />,
  { sizes: ['sm', 'md', 'lg'] },
)

describe('Slider', () => {
  it('renders with aria-label', () => {
    render(<Slider aria-label="Volume" defaultValue={[50]} />)
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument()
  })

  it('renders with default value', () => {
    render(<Slider aria-label="Volume" defaultValue={[75]} />)
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuenow', '75')
  })

  it('renders with min and max', () => {
    render(
      <Slider aria-label="Volume" defaultValue={[5]} min={0} max={10} />,
    )
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '10')
  })

  it('renders disabled state', () => {
    render(<Slider aria-label="Volume" defaultValue={[50]} disabled />)
    // Radix Slider uses data-disabled attribute rather than native disabled
    expect(screen.getByRole('slider')).toHaveAttribute('data-disabled')
  })

  it('disabled: the root carries the dimming class keyed on data-disabled (Root is a span, so `disabled:` never matches)', () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={[50]} disabled />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-disabled')
    expect(root.className).toContain('data-[disabled]:opacity-action-disabled')
    expect(screen.getByRole('slider').className).toContain('data-[disabled]:pointer-events-none')
  })

  it('supports step prop', () => {
    render(
      <Slider
        aria-label="Volume"
        defaultValue={[50]}
        step={10}
        min={0}
        max={100}
      />,
    )
    const slider = screen.getByRole('slider')
    expect(slider).toBeInTheDocument()
  })
})

describe('Slider marks', () => {
  it('renders a tick per number in `marks`, captioned with the value', () => {
    render(<Slider aria-label="Volume" defaultValue={[50]} marks={[0, 50, 100]} />)
    for (const v of ['0', '50', '100']) {
      expect(screen.getByText(v)).toBeInTheDocument()
    }
  })

  it('positions each tick by its place on the scale, honouring min/max', () => {
    const { container } = render(
      <Slider aria-label="Volume" defaultValue={[5]} min={0} max={10} marks={[0, 5, 10]} />,
    )
    const ticks = container.querySelectorAll('[aria-hidden="true"] > div')
    expect(ticks).toHaveLength(3)
    // 0 / 10 -> 0%, 5 / 10 -> 50%, 10 / 10 -> 100%
    expect((ticks[0] as HTMLElement).style.insetInlineStart).toBe('0%')
    expect((ticks[1] as HTMLElement).style.insetInlineStart).toBe('50%')
    expect((ticks[2] as HTMLElement).style.insetInlineStart).toBe('100%')
  })

  it('accepts object marks with custom labels', () => {
    render(
      <Slider
        aria-label="Volume"
        defaultValue={[50]}
        marks={[{ value: 0, label: 'Off' }, { value: 100, label: 'Max' }]}
      />,
    )
    expect(screen.getByText('Off')).toBeInTheDocument()
    expect(screen.getByText('Max')).toBeInTheDocument()
  })

  it('label: null draws the tick with no caption', () => {
    const { container } = render(
      <Slider aria-label="Volume" defaultValue={[50]} marks={[{ value: 25, label: null }]} />,
    )
    expect(container.querySelectorAll('[aria-hidden="true"] > div')).toHaveLength(1)
    expect(screen.queryByText('25')).not.toBeInTheDocument()
  })

  it('reads marks from Slider.Mark children', () => {
    render(
      <Slider aria-label="Volume" defaultValue={[50]}>
        <Slider.Mark value={30}>Launch</Slider.Mark>
      </Slider>,
    )
    expect(screen.getByText('Launch')).toBeInTheDocument()
  })

  it('merges both forms and sorts them by position', () => {
    const { container } = render(
      <Slider aria-label="Volume" defaultValue={[50]} marks={[100, 0]}>
        <Slider.Mark value={50} />
      </Slider>,
    )
    const ticks = [...container.querySelectorAll('[aria-hidden="true"] > div')]
    expect(ticks.map((t) => (t as HTMLElement).style.insetInlineStart)).toEqual([
      '0%',
      '50%',
      '100%',
    ])
  })

  it('marks are hidden from assistive tech — the thumb already announces the value', () => {
    const { container } = render(
      <Slider aria-label="Volume" defaultValue={[50]} marks={[0, 100]} />,
    )
    const group = container.querySelector('[aria-hidden="true"]')
    expect(group).toBeInTheDocument()
    expect(group).toContainElement(screen.getByText('0'))
  })

  it('renders no tick container when there are no marks', () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={[50]} />)
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument()
  })
})

describe('Slider value bubble', () => {
  it('is absent by default', () => {
    render(<Slider aria-label="Volume" defaultValue={[42]} />)
    expect(screen.queryByText('42')).not.toBeInTheDocument()
  })

  it('showValue renders the current value', () => {
    render(<Slider aria-label="Volume" defaultValue={[42]} showValue />)
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('formatValue controls the text', () => {
    render(
      <Slider
        aria-label="Volume"
        defaultValue={[42]}
        showValue
        formatValue={(v) => `${v}%`}
      />,
    )
    expect(screen.getByText('42%')).toBeInTheDocument()
  })

  it('renders one bubble per thumb on a range', () => {
    render(<Slider aria-label="Range" defaultValue={[20, 80]} showValue />)
    expect(screen.getByText('20')).toBeInTheDocument()
    expect(screen.getByText('80')).toBeInTheDocument()
  })

  it("showValue='interact' still renders the node, hidden until focus", () => {
    render(<Slider aria-label="Volume" defaultValue={[42]} showValue="interact" />)
    const bubble = screen.getByText('42')
    // opacity is CSS-driven off data-visible, so the node exists either way —
    // asserting on the attribute rather than a computed style jsdom won't apply
    expect(bubble).not.toHaveAttribute('data-visible')
  })

  it('the bubble is hidden from assistive tech (the thumb carries the value)', () => {
    render(<Slider aria-label="Volume" defaultValue={[42]} showValue />)
    expect(screen.getByText('42')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Slider inside FormField', () => {
  it('puts aria-invalid, aria-describedby and aria-required on the focusable thumb, not the root span', () => {
    const { container } = render(
      <FormField state="error" required>
        <Label>Budget</Label>
        <Slider defaultValue={[50]} />
        <FormHelperText>Pick a budget above 60</FormHelperText>
      </FormField>,
    )
    const thumb = screen.getByRole('slider', { name: 'Budget' })
    expect(thumb).toHaveAttribute('aria-invalid', 'true')
    expect(thumb).toHaveAttribute('aria-required', 'true')
    expect(thumb).toHaveAccessibleDescription('Pick a budget above 60')
    // The root span is not focusable, so the attributes there were never announced.
    const root = container.querySelector('[data-palette]') as HTMLElement
    expect(root).not.toHaveAttribute('aria-invalid')
    expect(root).not.toHaveAttribute('aria-describedby')
  })

  it('applies field aria to every thumb of a range', () => {
    render(
      <FormField state="error">
        <Label>Price</Label>
        <Slider defaultValue={[20, 80]} />
        <FormHelperText>Out of range</FormHelperText>
      </FormField>,
    )
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs).toHaveLength(2)
    for (const t of thumbs) {
      expect(t).toHaveAttribute('aria-invalid', 'true')
      expect(t).toHaveAccessibleDescription('Out of range')
    }
  })

  it('an explicit aria-describedby goes to the thumb too', () => {
    render(
      <>
        <p id="hint">Drag to set volume</p>
        <Slider aria-label="Volume" aria-describedby="hint" defaultValue={[50]} />
      </>,
    )
    expect(screen.getByRole('slider')).toHaveAccessibleDescription('Drag to set volume')
  })
})

describe('Slider thumb names', () => {
  it('a range keeps the built-in Minimum / Maximum names', async () => {
    const { container } = render(<Slider defaultValue={[20, 80]} />)
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs.map((t) => t.getAttribute('aria-label'))).toEqual(['Minimum', 'Maximum'])
    expect(thumbs[0]).toHaveAccessibleName('Minimum')
    expect(thumbs[1]).toHaveAccessibleName('Maximum')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('an aria-label on a range does not wipe the per-thumb names', () => {
    render(<Slider aria-label="Price" defaultValue={[20, 80]} />)
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs[0]).toHaveAccessibleName('Minimum')
    expect(thumbs[1]).toHaveAccessibleName('Maximum')
  })

  it('thumbLabels names each thumb', async () => {
    const { container } = render(
      <Slider defaultValue={[20, 80]} thumbLabels={['Lowest price', 'Highest price']} />,
    )
    expect(screen.getByRole('slider', { name: 'Lowest price' })).toHaveAttribute('aria-valuenow', '20')
    expect(screen.getByRole('slider', { name: 'Highest price' })).toHaveAttribute('aria-valuenow', '80')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('a thumb without a thumbLabels entry keeps its default', () => {
    render(<Slider defaultValue={[20, 80]} thumbLabels={['From']} />)
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs[0]).toHaveAccessibleName('From')
    expect(thumbs[1]).toHaveAccessibleName('Maximum')
  })

  it('thumbLabels[0] names a single thumb when there is no aria-label', () => {
    render(<Slider defaultValue={[50]} thumbLabels={['Volume']} />)
    expect(screen.getByRole('slider')).toHaveAccessibleName('Volume')
  })

  it('inside a FormField, range thumbs are named by the field label plus their own name', async () => {
    const { container } = render(
      <FormField>
        <Label>Price</Label>
        <Slider defaultValue={[20, 80]} />
      </FormField>,
    )
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs[0]).toHaveAccessibleName('Price Minimum')
    expect(thumbs[1]).toHaveAccessibleName('Price Maximum')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('inside a FormField, thumbLabels win over the field label', () => {
    render(
      <FormField>
        <Label>Price</Label>
        <Slider defaultValue={[20, 80]} thumbLabels={['Lowest price', 'Highest price']} />
      </FormField>,
    )
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs[0]).toHaveAccessibleName('Lowest price')
    expect(thumbs[1]).toHaveAccessibleName('Highest price')
  })
})
