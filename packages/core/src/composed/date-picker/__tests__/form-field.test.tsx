import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type * as React from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { FormField, type FormFieldProps, FormHelperText } from '../../../ui/form'
import { Label } from '../../../ui/label'
import { DatePicker } from '../date-picker'
import { DateRangePicker } from '../date-range-picker'
import { DateTimePicker } from '../date-time-picker'
import { TimePicker } from '../time-picker'

/** The props every picker forwards to its trigger button. */
type TriggerProps = Pick<
  React.ComponentPropsWithoutRef<'button'>,
  'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'
>

const day = new Date(2026, 6, 24, 14, 30)

const PICKERS = [
  {
    name: 'DatePicker',
    empty: (p: TriggerProps = {}) => <DatePicker {...p} />,
    filled: (p: TriggerProps = {}) => <DatePicker value={day} {...p} />,
    placeholder: 'Pick a date',
    value: 'Jul 24, 2026',
    standalone: 'Change date, Jul 24, 2026',
  },
  {
    name: 'DateRangePicker',
    empty: (p: TriggerProps = {}) => <DateRangePicker {...p} />,
    filled: (p: TriggerProps = {}) => (
      <DateRangePicker startDate={day} endDate={new Date(2026, 6, 28)} {...p} />
    ),
    placeholder: 'Pick a date range',
    value: 'Jul 24, 2026 - Jul 28, 2026',
    standalone: 'Change date range, Jul 24, 2026 - Jul 28, 2026',
  },
  {
    name: 'DateTimePicker',
    empty: (p: TriggerProps = {}) => <DateTimePicker {...p} />,
    filled: (p: TriggerProps = {}) => <DateTimePicker value={day} {...p} />,
    placeholder: 'Pick date & time',
    value: 'Jul 24, 2026 2:30 PM',
    standalone: 'Selected: Jul 24, 2026 2:30 PM',
  },
  {
    name: 'TimePicker',
    empty: (p: TriggerProps = {}) => <TimePicker {...p} />,
    filled: (p: TriggerProps = {}) => <TimePicker value={day} {...p} />,
    placeholder: 'Pick a time',
    value: '2:30 PM',
    standalone: 'Selected time: 2:30 PM',
  },
]

function inField(picker: React.ReactNode, props: Partial<FormFieldProps> = {}) {
  return (
    <>
      <span id="own">Own text</span>
      <FormField {...props}>
        <Label>Due</Label>
        {picker}
        <FormHelperText>Helper copy</FormHelperText>
      </FormField>
    </>
  )
}

describe.each(PICKERS)('$name in a FormField', ({ empty, filled, placeholder, value, standalone }) => {
  it('is named by the field label and the chosen value', () => {
    render(inField(filled()))
    expect(screen.getByRole('button')).toHaveAccessibleName(`Due ${value}`)
  })

  it('is named by the field label and the placeholder when empty', () => {
    render(inField(empty()))
    expect(screen.getByRole('button')).toHaveAccessibleName(`Due ${placeholder}`)
  })

  it('is described by the helper text, and is not invalid', () => {
    render(inField(filled()))
    expect(screen.getByRole('button')).toHaveAccessibleDescription('Helper copy')
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-invalid')
  })

  it('reports the error and required state, with no axe violations', async () => {
    const { container } = render(inField(filled(), { state: 'error', required: true }))
    const trigger = screen.getByRole('button')
    expect(trigger).toBeInvalid()
    expect(trigger).toHaveAccessibleDescription('Helper copy Required')
    expect(trigger).toHaveAccessibleName(`Due ${value}`)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps an explicit id, aria-describedby and aria-invalid', () => {
    render(
      inField(filled({ id: 'mine', 'aria-describedby': 'own', 'aria-invalid': false }), {
        state: 'error',
        required: true,
      }),
    )
    const trigger = screen.getByRole('button')
    expect(trigger).toHaveAttribute('id', 'mine')
    expect(trigger).toHaveAccessibleName(`Due ${value}`)
    expect(trigger).toHaveAccessibleDescription('Own text')
    expect(trigger).toHaveAttribute('aria-invalid', 'false')
  })

  it('keeps an explicit aria-label', () => {
    render(inField(filled({ 'aria-label': 'Launch day' })))
    expect(screen.getByRole('button')).toHaveAccessibleName('Launch day')
  })

  it('keeps an explicit aria-labelledby', () => {
    render(inField(filled({ 'aria-labelledby': 'own' })))
    expect(screen.getByRole('button')).toHaveAccessibleName('Own text')
  })

  it('keeps its own name outside a FormField', () => {
    const { rerender } = render(filled())
    expect(screen.getByRole('button')).toHaveAccessibleName(standalone)
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-labelledby')
    rerender(filled({ 'aria-label': 'Launch day' }))
    expect(screen.getByRole('button')).toHaveAccessibleName('Launch day')
  })
})

describe('DatePicker inline trigger in a FormField', () => {
  it('keeps the prefix in its name', () => {
    render(inField(<DatePicker trigger="inline" prefix="By" value={day} />))
    expect(screen.getByRole('button')).toHaveAccessibleName('Due By 24 Jul 2026')
  })
})

describe('TimePicker options', () => {
  it('say which one is chosen with aria-pressed, a state a button can carry', async () => {
    const user = userEvent.setup()
    render(<TimePicker value={day} minuteStep={30} showSeconds secondStep={30} />)
    await user.click(screen.getByRole('button'))

    const pressed = screen.getAllByRole('button', { pressed: true })
    expect(pressed.map((b) => b.getAttribute('aria-label'))).toEqual([
      '2 hours',
      '30 minutes',
      '00 seconds',
      'PM',
    ])
    expect(screen.getByRole('button', { name: '3 hours' })).toHaveAttribute('aria-pressed', 'false')
    expect(document.querySelector('button[aria-selected]')).toBeNull()

    const group = screen.getByRole('group', { name: 'Time picker' })
    expect(await axe(group)).toHaveNoViolations()
  })
})
