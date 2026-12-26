import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect, waitFor } from 'storybook/test'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible'
import { Button } from './button'
import { Input } from './input'
import { focusWithRing, describeClips, ringTestStory } from '#.storybook/focus-ring'

const meta: Meta<typeof Collapsible> = {
  title: 'Components/Layout/Collapsible',
  component: Collapsible,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof Collapsible>

export const Default: Story = {
  parameters: { chromatic: { delay: 500 } },
  render: () => (
    <Collapsible className="w-80 space-y-ds-02">
      <div className="flex items-center justify-between space-x-ds-04">
        <h4 className="text-ds-sm font-semibold">Starred repositories</h4>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm">
            Toggle
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-control border border-surface-border-strong px-ds-04 py-ds-02 text-ds-sm">
        @radix-ui/primitives
      </div>
      <CollapsibleContent className="space-y-ds-02">
        <div className="rounded-control border border-surface-border-strong px-ds-04 py-ds-02 text-ds-sm">
          @radix-ui/colors
        </div>
        <div className="rounded-control border border-surface-border-strong px-ds-04 py-ds-02 text-ds-sm">
          @stitches/react
        </div>
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Initially, hidden content should not be visible
    await expect(canvas.queryByText('@radix-ui/colors')).toBeNull()
    // Click toggle to expand
    await userEvent.click(canvas.getByRole('button', { name: /toggle/i }))
    // Verify expanded content is visible
    await expect(canvas.getByText('@radix-ui/colors')).toBeVisible()
  },
}

export const DefaultOpen: Story = {
  render: () => (
    <Collapsible defaultOpen className="w-80 space-y-ds-02">
      <div className="flex items-center justify-between space-x-ds-04">
        <h4 className="text-ds-sm font-semibold">Starred repositories</h4>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm">
            Toggle
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-control border border-surface-border-strong px-ds-04 py-ds-02 text-ds-sm">
        @radix-ui/primitives
      </div>
      <CollapsibleContent className="space-y-ds-02">
        <div className="rounded-control border border-surface-border-strong px-ds-04 py-ds-02 text-ds-sm">
          @radix-ui/colors
        </div>
        <div className="rounded-control border border-surface-border-strong px-ds-04 py-ds-02 text-ds-sm">
          @stitches/react
        </div>
      </CollapsibleContent>
    </Collapsible>
  ),
}

/**
 * A field flush against the open content's edge keeps its whole focus ring:
 * the content clips only while its height animates.
 */
export const TestFocusRingInsideContent: Story = {
  ...ringTestStory,
  name: 'Test: focus ring inside open content',
  render: () => (
    <Collapsible className="w-80 space-y-ds-02">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm">
          Toggle
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent data-testid="content">
        <Input aria-label="Webhook URL" />
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /toggle/i }))
    // Still clipped while the height animates open.
    await expect(getComputedStyle(canvas.getByTestId('content')).overflowY).toBe('hidden')
    const input = canvas.getByRole('textbox', { name: 'Webhook URL' })
    await focusWithRing(input)
    await waitFor(() => expect(describeClips(input)).toBe(''), { timeout: 2000 })
  },
}
