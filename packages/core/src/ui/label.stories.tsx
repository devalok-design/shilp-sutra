import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { Label } from './label'
import { Input } from './input'

const meta: Meta<typeof Label> = {
  title: 'Components/Forms/Label',
  component: Label,
  tags: ['autodocs', 'stable'],
  argTypes: {
    required: { control: 'boolean' },
  },
}
export default meta
type Story = StoryObj<typeof Label>

export const Default: Story = {
  args: {
    children: 'Email address',
  },
}

export const Required: Story = {
  args: {
    children: 'Full name',
    required: true,
  },
}

export const WithInput: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-02">
      <Label htmlFor="name">Full name</Label>
      <Input id="name" placeholder="Enter your name" />
    </div>
  ),
}

export const RequiredWithInput: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-02">
      <Label htmlFor="email" required>
        Email address
      </Label>
      <Input id="email" type="email" placeholder="you@example.com" />
    </div>
  ),
}

/** Wrapped lines keep clear of each other. Devanagari needs it most: its vowel signs sit above and below the line. */
export const WrappedHindi: Story = {
  name: 'Test: wrapped lines do not touch',
  render: () => (
    <div className="flex items-start gap-ds-03" style={{ width: 200 }}>
      <input type="checkbox" id="notify" />
      <Label htmlFor="notify">मुझे परियोजना की हर नई टिप्पणी की सूचना ईमेल पर भेजें</Label>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText(/मुझे/)
    const range = document.createRange()
    range.selectNodeContents(label)
    const tops = [...new Set([...range.getClientRects()].map((line) => line.top))]
    await expect(tops.length).toBeGreaterThan(1)
    const fontSize = parseFloat(getComputedStyle(label).fontSize)
    await expect((tops[1] - tops[0]) / fontSize).toBeGreaterThanOrEqual(1.25)
  },
}

/** The taller line must not move a form: one line still takes one font size of space. */
export const OneLineKeepsItsHeight: Story = {
  name: 'Test: one line takes the same space',
  render: () => (
    <div data-testid="stack" style={{ display: 'grid' }}>
      <Label>Email</Label>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const stack = within(canvasElement).getByTestId('stack')
    const fontSize = parseFloat(getComputedStyle(stack.firstElementChild!).fontSize)
    await expect(Math.abs(stack.getBoundingClientRect().height - fontSize)).toBeLessThanOrEqual(0.5)
  },
}

/** The space a form puts around a label stays: `space-y-*` on the parent, or a margin of its own. */
export const KeepsTheSpaceAround: Story = {
  name: 'Test: the space around a label stays',
  render: () => (
    <div className="flex flex-col space-y-4" style={{ width: 240 }}>
      <Label htmlFor="space-email">Email</Label>
      <Input id="space-email" />
      <Label htmlFor="space-name" className="mb-ds-03 block">Name</Label>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const label = canvas.getByText('Email')
    const gap = canvas.getByLabelText('Email').getBoundingClientRect().top - label.getBoundingClientRect().bottom
    await expect(gap).toBeGreaterThanOrEqual(15)
    await expect(getComputedStyle(canvas.getByText('Name')).marginBottom).toBe('8px')
  },
}

/** A label with its own text size brings its own line height, and takes all of it. */
export const OwnTextSize: Story = {
  name: 'Test: a label with its own text size keeps its space',
  render: () => (
    <div data-testid="stack" style={{ display: 'grid' }}>
      <Label className="text-body-sm">Email</Label>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const stack = within(canvasElement).getByTestId('stack')
    const lineHeight = parseFloat(getComputedStyle(stack.firstElementChild!).lineHeight)
    await expect(Math.abs(stack.getBoundingClientRect().height - lineHeight)).toBeLessThanOrEqual(0.5)
  },
}

/** `first-line` does not apply to a flex or grid box, so such a label keeps its old line height. */
export const FlexLabel: Story = {
  name: 'Test: a flex label takes the same space',
  render: () => (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 8 }}>
      {['flex', 'inline-flex', 'grid'].map((display) => (
        <Label key={display} data-testid={display} className={`${display} items-center gap-ds-02`}>Email</Label>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const display of ['flex', 'inline-flex', 'grid']) {
      await expect(canvas.getByTestId(display).offsetHeight).toBe(14)
    }
  },
}
