import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect } from 'storybook/test'
import { useState } from 'react'
import { IconSearch, IconX, IconMail, IconLock, IconEye, IconEyeOff } from '@tabler/icons-react'
import { Input } from './input'
import { Icon } from './icon'
import { Button } from './button'
import { Label } from './label'

const meta: Meta<typeof Input> = {
  title: 'Components/Inputs/Input',
  component: Input,
  tags: ['autodocs', 'stable'],
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    state: { control: 'select', options: ['default', 'error', 'warning', 'success'] },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
}
export default meta
type Story = StoryObj<typeof Input>

/** Basic input with Storybook controls for size, state, disabled, and readOnly. */
export const Default: Story = {
  args: {
    placeholder: 'Enter text...',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByPlaceholderText('Enter text...')
    await userEvent.type(input, 'Hello world')
    await expect(input).toHaveValue('Hello world')
  },
}

/** All four sizes side-by-side, each with a search icon to show automatic icon scaling. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04 max-w-sm">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex flex-col gap-ds-01">
          <Label className="text-ds-xs text-surface-fg-muted uppercase tracking-wider">{size}</Label>
          <Input
            size={size}
            startSection={<Icon icon={IconSearch} />}
            placeholder={`Size ${size}`}
          />
        </div>
      ))}
    </div>
  ),
}

/** Leading search icon via startSection — icon size auto-scales with input size. */
export const WithSearchIcon: Story = {
  args: {
    size: 'md',
    startSection: <Icon icon={IconSearch} />,
    placeholder: 'Search projects...',
  },
}

/** Clickable clear button in endSection. Type to see the clear button appear. */
export const WithClearButton: Story = {
  render: () => {
    const [value, setValue] = useState('Hello, world!')
    return (
      <div className="max-w-sm">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          startSection={<Icon icon={IconSearch} />}
          endSection={
            value ? (
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setValue('')}
                aria-label="Clear"
              >
                <Icon icon={IconX} />
              </Button>
            ) : null
          }
          endSectionClickable={!!value}
          placeholder="Type something..."
        />
      </div>
    )
  },
}

/** Start icon + end button together — email field with a mail icon and visibility toggle. */
export const BothSections: Story = {
  render: () => {
    const [show, setShow] = useState(false)
    return (
      <div className="max-w-sm">
        <Input
          type={show ? 'text' : 'password'}
          startSection={<Icon icon={IconLock} />}
          endSection={
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              <Icon icon={show ? IconEyeOff : IconEye} />
            </Button>
          }
          endSectionClickable
          placeholder="Enter password..."
          defaultValue="secret123"
        />
      </div>
    )
  },
}

/** startSection with a plain text node — useful for currency prefixes, URL protocols, etc. */
export const TextPrefix: Story = {
  render: () => (
    <div className="max-w-sm">
      <Input
        startSection="$"
        placeholder="0.00"
        type="number"
      />
    </div>
  ),
}

/** Label sections — strings get a tinted background and border separator automatically. */
export const LabelSections: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04 max-w-md">
      <div className="flex flex-col gap-ds-01">
        <Label>Currency</Label>
        <Input startSection="$" placeholder="0.00" />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>URL protocol</Label>
        <Input startSection="https://" placeholder="example.com" />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>Domain suffix</Label>
        <Input endSection=".com" placeholder="yoursite" />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>Both sides</Label>
        <Input startSection="$" endSection=".00" placeholder="0" />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>Email handle</Label>
        <Input startSection="@" placeholder="username" />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>Unit suffix</Label>
        <Input startSection="kg" endSection="per item" placeholder="0" />
      </div>
    </div>
  ),
}

/** Mixed sections — label on one side, icon on the other. */
export const MixedSections: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04 max-w-md">
      <div className="flex flex-col gap-ds-01">
        <Label>Label start + icon end</Label>
        <Input
          startSection="https://"
          endSection={<Icon icon={IconSearch} />}
          placeholder="Search URL..."
        />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>Icon start + label end</Label>
        <Input
          startSection={<Icon icon={IconMail} />}
          endSection="@gmail.com"
          placeholder="username"
        />
      </div>
    </div>
  ),
}

/** All validation states with labels showing the border/ring color treatment. */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04 max-w-sm">
      {([
        { state: 'default', label: 'Default', placeholder: 'Default state' },
        { state: 'error', label: 'Error', value: 'invalid-email' },
        { state: 'warning', label: 'Warning', value: 'weak-password' },
        { state: 'success', label: 'Success', value: 'verified@example.com' },
      ] as const).map(({ state, label, ...rest }) => (
        <div key={state} className="flex flex-col gap-ds-01">
          <Label>{label}</Label>
          <Input
            state={state === 'default' ? undefined : state}
            startSection={<Icon icon={IconMail} />}
            {...rest}
          />
        </div>
      ))}
    </div>
  ),
}

/**
 * Read-only vs editable, both with sections. Only the read-only field takes
 * the sunken fill and the default cursor; an icon or label section alone must
 * not. The play function compares the computed fills in a real browser.
 */
export const ReadOnly: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-05 max-w-sm">
      <div className="flex flex-col gap-ds-03">
        <Label htmlFor="ro-editable">Editable, with sections</Label>
        <Input id="ro-editable" startSection={<Icon icon={IconMail} />} endSection="@devalok.in" placeholder="name" />
      </div>
      <div className="flex flex-col gap-ds-03">
        <Label htmlFor="ro-readonly">Read-only, with sections</Label>
        <Input id="ro-readonly" readOnly startSection={<Icon icon={IconMail} />} endSection="@devalok.in" defaultValue="mudit" />
      </div>
      <div className="flex flex-col gap-ds-03">
        <Label htmlFor="ro-bare">Editable, bare</Label>
        <Input id="ro-bare" placeholder="no sections" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const wrap = (label: string) => canvas.getByLabelText(label).parentElement!
    const style = (label: string) => getComputedStyle(wrap(label))
    const editable = style('Editable, with sections')
    const bare = style('Editable, bare')
    const readOnly = style('Read-only, with sections')
    await expect(editable.backgroundColor).toBe(bare.backgroundColor)
    await expect(editable.cursor).not.toBe('default')
    await expect(readOnly.backgroundColor).not.toBe(bare.backgroundColor)
    await expect(readOnly.cursor).toBe('default')
  },
}

/** Disabled input — shows reduced opacity and not-allowed cursor on the wrapper. */
export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'Cannot edit this',
    startSection: <Icon icon={IconLock} />,
  },
}

/**
 * Focus ring demo — click the input to see the container-level focus ring
 * wrap around the entire input + icons as one visual unit.
 */
export const FocusRing: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-03 max-w-sm">
      <p className="text-ds-sm text-surface-fg-muted">
        Click the input below. The focus ring wraps the entire container
        (input + icons), not just the text field.
      </p>
      <Input
        startSection={<Icon icon={IconSearch} />}
        endSection={
          <Button variant="ghost" size="icon-xs" aria-label="Clear">
            <Icon icon={IconX} />
          </Button>
        }
        endSectionClickable
        placeholder="Focus me..."
      />
    </div>
  ),
}

/** wrapperClassName overrides the wrapper div's styles — here we add a custom background and border radius. */
export const WrapperClassName: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04 max-w-sm">
      <div className="flex flex-col gap-ds-01">
        <Label>Custom wrapper background</Label>
        <Input
          wrapperClassName="bg-accent-2 border-accent-6"
          startSection={<Icon icon={IconSearch} />}
          placeholder="Tinted wrapper..."
        />
      </div>
      <div className="flex flex-col gap-ds-01">
        <Label>Rounded full</Label>
        <Input
          wrapperClassName="rounded-pill"
          startSection={<Icon icon={IconSearch} />}
          placeholder="Pill-shaped input..."
        />
      </div>
    </div>
  ),
}

/**
 * Design refresh 2026-08-24 — every size now carries the same 12px inline
 * padding, so a stack of mixed-size fields shares one text baseline on the
 * left. Before this, xs/sm/md/lg stepped 4/8/8/12px and the column ragged.
 * The ground also moved to the `field` role token: light sits a hair off the
 * page and the border does the work of defining the control.
 */
export const PaddingAlignsAcrossSizes: Story = {
  render: () => (
    <div className="flex w-[340px] flex-col gap-ds-03">
      <Input size="xs" placeholder="Search deliverables" />
      <Input size="sm" placeholder="Filter by assignee" />
      <Input size="md" placeholder="Project name" />
      <Input size="lg" placeholder="Brand guidelines v3" />
    </div>
  ),
}

/**
 * Validation edges moved from ramp step 7 to step 8 for error and success,
 * which is what clears the WCAG 1.4.11 3:1 non-text bar: error 2.831:1 →
 * 3.929:1, success 2.557:1 → 3.441:1 in light. Warning was deliberately left
 * at step 7 by the designers and still measures 2.319:1 — see docs/deviations.md.
 */
export const ValidationEdgeContrast: Story = {
  render: () => (
    <div className="flex w-[340px] flex-col gap-ds-03">
      <Input state="error" defaultValue="notanemail" />
      <Input state="warning" defaultValue="Billing code expires Friday" />
      <Input state="success" defaultValue="hello@devalok.in" />
    </div>
  ),
}
