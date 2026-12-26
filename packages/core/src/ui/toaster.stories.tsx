import * as React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect, waitFor } from 'storybook/test'
import { Toaster, type ToasterProps } from './toaster'
import { toast } from './toast'
import { Button } from './button'

const meta: Meta<typeof Toaster> = {
  title: 'Components/Feedback/Toaster',
  component: Toaster,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof Toaster>

export const BottomRight: Story = {
  render: () => (
    <>
      <Button onClick={() => toast.success('Bottom-right (default)')}>
        Show Toast
      </Button>
      <Toaster position="bottom-right" />
    </>
  ),
}

export const TopCenter: Story = {
  render: () => (
    <>
      <Button onClick={() => toast.info('Top-center toast')}>
        Show Toast
      </Button>
      <Toaster position="top-center" />
    </>
  ),
}

export const WithCloseButton: Story = {
  render: () => (
    <>
      <Button onClick={() => toast.success('Has a close button')}>
        Show Toast
      </Button>
      <Toaster closeButton />
    </>
  ),
}

function AllPositionsDemo() {
  const positions: ToasterProps['position'][] = [
    'top-left',
    'top-center',
    'top-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ]

  const [position, setPosition] =
    React.useState<ToasterProps['position']>('bottom-right')

  return (
    <>
      <div className="flex flex-wrap gap-ds-03">
        {positions.map((pos) => (
          <Button
            key={pos}
            variant={pos === position ? 'default' : 'outline'}
            onClick={() => {
              setPosition(pos)
              toast.dismiss()
              setTimeout(() => toast.info(`Position: ${pos}`), 100)
            }}
          >
            {pos}
          </Button>
        ))}
      </div>
      <Toaster position={position} />
    </>
  )
}

/**
 * Keyboard regression test: Alt+T moves focus into the toasts and pauses
 * their timers. Leaving with Tab must let them auto-close again (before the
 * fix they stayed forever; Escape already worked).
 */
export const TabOutResumesTimer: Story = {
  tags: ['!autodocs'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <>
      <Button onClick={() => toast.info('Short toast', { duration: 1000 })}>Show Toast</Button>
      <Toaster />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Show Toast' }))
    await waitFor(() => expect(document.querySelector('[data-sonner-toast]')).not.toBeNull())
    await userEvent.keyboard('{Alt>}[KeyT]{/Alt}')
    const list = document.querySelector('[data-sonner-toaster]') as HTMLElement
    await expect(list.contains(document.activeElement)).toBe(true)
    // Tab until focus leaves the toast list.
    for (let i = 0; i < 5 && list.contains(document.activeElement); i++) {
      await userEvent.tab()
    }
    await expect(list.contains(document.activeElement)).toBe(false)
    await waitFor(
      () => expect(document.querySelector('[data-sonner-toast]')).toBeNull(),
      { timeout: 4000 },
    )
  },
}

export const AllPositions: Story = {
  render: () => <AllPositionsDemo />,
}
