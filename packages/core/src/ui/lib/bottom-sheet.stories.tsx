import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'
import { expect, screen, userEvent, within, waitFor } from 'storybook/test'
import { BottomSheet } from './bottom-sheet'
import { Button } from '../button'

const meta: Meta<typeof BottomSheet> = {
  title: 'Components/Overlays/BottomSheet',
  component: BottomSheet,
  tags: ['autodocs'],
  globals: { viewport: 'mobile' },
}
export default meta
type Story = StoryObj<typeof BottomSheet>

export const Default: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>Open BottomSheet</Button>
        <BottomSheet open={open} onOpenChange={setOpen} title="Example Sheet">
          <h3 className="text-ds-lg font-semibold mb-ds-03">Bottom Sheet</h3>
          <p className="text-surface-fg-muted">Swipe down to dismiss, or tap the backdrop.</p>
        </BottomSheet>
      </>
    )
  },
}

export const NoDragHandle: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>Open</Button>
        <BottomSheet open={open} onOpenChange={setOpen} title="No Handle" dragHandle={false}>
          <p>No drag handle on this sheet.</p>
        </BottomSheet>
      </>
    )
  },
}

/** Content longer than the sheet scrolls with a finger. Only the handle starts the swipe that closes. */
export const LongContent: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>Open</Button>
        <BottomSheet open={open} onOpenChange={setOpen} title="Long content" showTitle>
          {Array.from({ length: 60 }, (_, i) => <p key={i} className="py-ds-03 text-body-md">Line {i + 1}</p>)}
        </BottomSheet>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    const sheet = await screen.findByRole('dialog', { name: 'Long content' })
    await expect(sheet.scrollHeight).toBeGreaterThan(sheet.clientHeight)
    await expect(getComputedStyle(sheet).touchAction).toBe('auto')
  },
}

/** Dragged down a little and let go, the sheet goes back up, so its last button stays on the screen. */
export const ShortDrag: Story = {
  name: 'Test: a short drag goes back',
  render: LongContent.render,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }))
    const sheet = await screen.findByRole('dialog', { name: 'Long content' })
    const gap = () => Math.abs(sheet.getBoundingClientRect().bottom - window.innerHeight)
    await waitFor(() => expect(gap()).toBeLessThan(1))
    const handle = sheet.firstElementChild!
    const x = window.innerWidth / 2
    const y = handle.getBoundingClientRect().top + 10
    const send = (type: string, to: number) =>
      handle.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: to }))
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    send('pointerdown', y)
    for (let i = 1; i <= 12; i++) {
      send('pointermove', y + i * 4)
      await wait(20)
    }
    await expect(gap()).toBeGreaterThan(20)
    await wait(200)
    send('pointerup', y + 48)
    await waitFor(() => expect(gap()).toBeLessThan(1), { timeout: 3000 })
    await expect(sheet).toBeInTheDocument()
  },
}
