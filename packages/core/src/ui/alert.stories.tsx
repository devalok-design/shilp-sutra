import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect, fn, waitFor } from 'storybook/test'
import { Alert } from './alert'
import { Button } from './button'
import { Input } from './input'
import { Label } from './label'

const meta: Meta<typeof Alert> = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  tags: ['autodocs', 'stable'],
  argTypes: {
    color: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    title: { control: 'text' },
  },
}
export default meta
type Story = StoryObj<typeof Alert>

export const Info: Story = {
  args: {
    color: 'info',
    title: 'Information',
    children: 'This is an informational alert with helpful context.',
  },
}

export const Success: Story = {
  args: {
    color: 'success',
    title: 'Success',
    children: 'Your changes have been saved successfully.',
  },
}

export const Warning: Story = {
  args: {
    color: 'warning',
    title: 'Warning',
    children: 'Your session will expire in 5 minutes. Save your work.',
  },
}

export const Error: Story = {
  args: {
    color: 'error',
    title: 'Error',
    children: 'Failed to save changes. Please try again.',
  },
}

export const WithoutTitle: Story = {
  args: {
    color: 'info',
    children: 'This alert has no title, just a message.',
  },
}

export const Dismissible: Story = {
  args: {
    color: 'warning',
    title: 'Dismissible Alert',
    children: 'You can dismiss this alert by clicking the X button.',
    onDismiss: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)

    // Verify the alert content is visible
    await expect(canvas.getByText('Dismissible Alert')).toBeVisible()
    await expect(canvas.getByText('You can dismiss this alert by clicking the X button.')).toBeVisible()

    // Click the dismiss button
    const dismissButton = canvas.getByRole('button', { name: /dismiss/i })
    await expect(dismissButton).toBeVisible()
    await userEvent.click(dismissButton)

    // onDismiss fires after the exit animation completes (AnimatePresence.onExitComplete)
    await waitFor(() => expect(args.onDismiss).toHaveBeenCalledTimes(1))
  },
}

/** Under the dates it is about. The button says what will happen. */
export const BesideWhatItIsAbout: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-ds-05">
      <div className="grid gap-ds-04 sm:grid-cols-2">
        <div className="grid min-w-0 gap-ds-02">
          <Label htmlFor="leave-from">From</Label>
          <Input id="leave-from" defaultValue="12 Jan 2027" />
        </div>
        <div className="grid min-w-0 gap-ds-02">
          <Label htmlFor="leave-to">To</Label>
          <Input id="leave-to" defaultValue="15 Jan 2027" />
        </div>
      </div>
      <Alert color="warning" title="4 days, and you have 2 left.">
        The other 2 will be unpaid. बाकी दो दिन बिना वेतन के होंगे।
      </Alert>
      <div className="flex justify-end gap-ds-03">
        <Button variant="soft" color="neutral">Cancel</Button>
        <Button>Ask for 4 days</Button>
      </div>
    </div>
  ),
}

/** On the row that has the problem. The heading only counts. */
export const OnTheRow: Story = {
  render: () => (
    <div className="max-w-lg">
      <div className="mb-ds-03 flex items-baseline justify-between gap-ds-04">
        <h3 className="text-heading-sm">Companies</h3>
        <span className="text-body-sm text-surface-fg-muted">1 of 3 stops payroll</span>
      </div>
      {[
        { name: 'Devalok Pvt Ltd', since: 'Since 14 Aug 2025' },
        { name: 'Devalok LLP' },
        { name: 'Devalok Studio', since: 'Until 13 Aug 2025' },
      ].map(({ name, since }) => (
        <div key={name} className="flex items-center gap-ds-04 border-t border-surface-border py-ds-04">
          <div className="min-w-0 flex-1">
            <p className="text-body-md font-semibold">{name}</p>
            {since ? (
              <p className="text-body-sm text-surface-fg-subtle">{since}</p>
            ) : (
              <Alert size="sm" color="warning" role="note">
                Payroll waits for this company’s details
              </Alert>
            )}
          </div>
          {!since && <Button size="sm">Fill in</Button>}
        </div>
      ))}
    </div>
  ),
}

/** A label gets its own line. A sentence runs on into the text. */
export const Titles: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-ds-06">
      <Alert color="warning" title="Caution">
        Changes to the system settings take effect at once.
      </Alert>
      <Alert color="error" title="Your letters didn’t load.">
        They are safe. Try again in a minute.
      </Alert>
      <Alert color="info" title="How cashouts work">
        <p>Days left on 15 December are paid out.</p>
        <p>You choose how many to keep.</p>
      </Alert>
      <Alert color="error" title="Upload failed.">
        quarterly_financial_summary_final_approved_version_2026_december.pdf is over 20 MB.
      </Alert>
    </div>
  ),
}

export const Boxes: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-ds-04">
      {(['outline', 'solid'] as const).flatMap((variant) =>
        (['info', 'success', 'warning', 'error', 'neutral'] as const).map((color) => (
          <Alert key={variant + color} variant={variant} color={color} title="Exports pause on Sunday." onDismiss={() => {}}>
            They start again at 6 am.
          </Alert>
        )),
      )}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => {
    const sizes = ['sm', 'md', 'lg'] as const
    return (
      <div className="flex flex-col gap-ds-06 max-w-lg">
        {sizes.map((size) => (
          <Alert key={size} color="info" size={size} title={`Size: ${size}`}>
            This is a {size} alert with title and body text.
          </Alert>
        ))}
      </div>
    )
  },
}

export const AllVariants: Story = {
  render: () => {
    const variants = ['info', 'success', 'warning', 'error'] as const
    const messages: Record<typeof variants[number], string> = {
      info: 'A new version of the platform is available.',
      success: 'Attendance marked successfully for today.',
      warning: 'You have 2 pending break requests to review.',
      error: 'Could not connect to the database. Retrying...',
    }

    return (
      <div className="flex flex-col gap-ds-06 max-w-lg">
        <div>
          <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">With Title</p>
          <div className="flex flex-col gap-ds-03">
            {variants.map((variant) => (
              <Alert key={variant} color={variant} title={variant.charAt(0).toUpperCase() + variant.slice(1)}>
                {messages[variant]}
              </Alert>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Without Title</p>
          <div className="flex flex-col gap-ds-03">
            {variants.map((variant) => (
              <Alert key={`no-title-${variant}`} color={variant}>
                {messages[variant]}
              </Alert>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Dismissible</p>
          <div className="flex flex-col gap-ds-03">
            {variants.map((variant) => (
              <Alert key={`dismiss-${variant}`} color={variant} title={variant.charAt(0).toUpperCase() + variant.slice(1)} onDismiss={() => {}}>
                {messages[variant]}
              </Alert>
            ))}
          </div>
        </div>
      </div>
    )
  },
}
