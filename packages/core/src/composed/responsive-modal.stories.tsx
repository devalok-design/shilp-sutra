import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import {
  ResponsiveModal,
  ResponsiveModalBackground,
  ResponsiveModalBody,
  ResponsiveModalClose,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalTrigger,
} from './responsive-modal'

const meta: Meta<typeof ResponsiveModal> = {
  title: 'Patterns/ResponsiveModal',
  component: ResponsiveModal,
  tags: ['autodocs', 'stable'],
  parameters: {
    docs: {
      description: {
        component:
          'Centered Dialog on desktop (md+), partial bottom sheet on mobile (<768px). ' +
          'Resize the preview below 768px to switch modes. On mobile: drag the handle to ' +
          'dismiss, or set `snapPoints` for iOS-style detents.',
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof ResponsiveModal>

const fields = (
  <div className="flex flex-col gap-ds-04">
    <div className="flex flex-col gap-ds-02">
      <Label htmlFor="rm-name">Name</Label>
      <Input id="rm-name" defaultValue="Ada Lovelace" />
    </div>
    <div className="flex flex-col gap-ds-02">
      <Label htmlFor="rm-email">Email</Label>
      <Input id="rm-email" type="email" defaultValue="ada@example.com" />
    </div>
  </div>
)

export const Default: Story = {
  render: () => (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild>
        <Button>Edit profile</Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Edit profile</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            Update your details. Changes save when you apply.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>{fields}</ResponsiveModalBody>
        <ResponsiveModalFooter>
          <ResponsiveModalClose asChild>
            <Button variant="soft">Cancel</Button>
          </ResponsiveModalClose>
          <Button>Apply</Button>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
}

/**
 * A long body scrolls inside the panel while the header and footer stay pinned —
 * the height caps at 85dvh (desktop) / 90dvh (mobile).
 */
export const ScrollingBody: Story = {
  render: () => (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild>
        <Button>Terms</Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Terms of service</ResponsiveModalTitle>
          <ResponsiveModalDescription>Please review before continuing.</ResponsiveModalDescription>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>
          <div className="flex flex-col gap-ds-04 text-ds-md text-surface-fg-muted">
            {Array.from({ length: 20 }, (_, i) => (
              <p key={i}>
                Section {i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua.
              </p>
            ))}
          </div>
        </ResponsiveModalBody>
        <ResponsiveModalFooter>
          <ResponsiveModalClose asChild>
            <Button variant="soft">Decline</Button>
          </ResponsiveModalClose>
          <Button>Accept</Button>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
}

/**
 * `snapPoints={[0.4, 0.9]}` makes the mobile sheet rest at 40% or 90% of the
 * viewport; drag between them, or below 40% to dismiss. On desktop the prop is
 * ignored (always a centered Dialog).
 */
export const WithSnapPoints: Story = {
  render: () => (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild>
        <Button>Open picker</Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent snapPoints={[0.4, 0.9]} defaultSnapPoint={0}>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Choose a slot</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>
          <div className="flex flex-col gap-ds-02">
            {Array.from({ length: 12 }, (_, i) => (
              <Button key={i} variant="soft" fullWidth>
                {9 + i}:00
              </Button>
            ))}
          </div>
        </ResponsiveModalBody>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
}

/**
 * `dismissable={false}` removes the close button and blocks Escape / outside-click
 * / drag-dismiss — the modal only closes through your own action.
 */
export const NonDismissable: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Start task</Button>
        <ResponsiveModal open={open} onOpenChange={setOpen} dismissable={false}>
          <ResponsiveModalContent>
            <ResponsiveModalHeader>
              <ResponsiveModalTitle>Working…</ResponsiveModalTitle>
              <ResponsiveModalDescription>This cannot be interrupted.</ResponsiveModalDescription>
            </ResponsiveModalHeader>
            <ResponsiveModalBody>Processing your request.</ResponsiveModalBody>
            <ResponsiveModalFooter>
              <Button onClick={() => setOpen(false)}>Force close</Button>
            </ResponsiveModalFooter>
          </ResponsiveModalContent>
        </ResponsiveModal>
      </>
    )
  },
}

/**
 * `ResponsiveModalBackground` paints a full-bleed layer behind the content
 * (`-z-10`, clipped to the panel radius) — a gradient here; render an aurora,
 * image, or canvas in real use. The close button and body still sit above it.
 */
export const WithBackground: Story = {
  render: () => (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild>
        <Button>Celebrate</Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent>
        <ResponsiveModalBackground className="bg-linear-to-br from-accent-3 to-accent-6 opacity-40" />
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>You did it!</ResponsiveModalTitle>
          <ResponsiveModalDescription>All tasks complete for today.</ResponsiveModalDescription>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>Nice work. Take a break.</ResponsiveModalBody>
        <ResponsiveModalFooter>
          <ResponsiveModalClose asChild>
            <Button>Done</Button>
          </ResponsiveModalClose>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const shownPart = (sheet: HTMLElement) => (window.innerHeight - sheet.getBoundingClientRect().top) / window.innerHeight
const restsAt = (sheet: HTMLElement, part: number) =>
  waitFor(() => expect(shownPart(sheet)).toBeCloseTo(part, 2), { timeout: 3000 })
/** Presses on the handle of the sheet and lets go `by` pixels further down. 0 is a tap. */
async function dragHandle(sheet: HTMLElement, by: number, { steps = 12, hold = by ? 200 : 60 } = {}) {
  const handle = sheet.firstElementChild!
  const from = handle.getBoundingClientRect().top + 8
  const send = (type: string, clientY: number) =>
    handle.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: 195, clientY }))
  send('pointerdown', from)
  for (let i = 1; by && i <= steps; i++) {
    send('pointermove', from + (by * i) / steps)
    await wait(16)
  }
  if (hold) await wait(hold)
  send('pointerup', from + by)
}

/** The sheet opens at its first stop, and a drag moves it between the stops. */
export const SnapPointsOnPhone: Story = {
  name: 'Test: the sheet rests at its snap points',
  globals: { viewport: 'phone' },
  parameters: {
    viewport: {
      defaultViewport: 'phone',
      options: { phone: { name: 'Phone', styles: { width: '390px', height: '760px' }, type: 'mobile' } },
    },
  },
  render: WithSnapPoints.render,
  play: async ({ canvasElement }) => {
    const user = userEvent.setup()
    await user.click(within(canvasElement).getByRole('button', { name: 'Open picker' }))
    const sheet = await screen.findByRole('dialog', { name: 'Choose a slot' })
    // It comes up to its stop and never higher.
    let highest = 0
    for (let i = 0; i < 60; i++) {
      highest = Math.max(highest, shownPart(sheet))
      await new Promise(requestAnimationFrame)
    }
    await expect(highest).toBeLessThan(0.43)
    await restsAt(sheet, 0.4)
    // Too short to reach the next stop: it goes back.
    await dragHandle(sheet, -60)
    await wait(300)
    await restsAt(sheet, 0.4)
    await dragHandle(sheet, -300)
    // A tap while it moves does not hold it there.
    await wait(60)
    await dragHandle(sheet, 0)
    await restsAt(sheet, 0.9)
    await dragHandle(sheet, 300)
    await restsAt(sheet, 0.4)
    // Caught on the way to a stop: what counts is where it is let go.
    await dragHandle(sheet, -300)
    await restsAt(sheet, 0.9)
    await dragHandle(sheet, 300)
    await wait(30)
    await dragHandle(sheet, 140)
    await wait(300)
    await restsAt(sheet, 0.4)
    // A second finger that lifts does not end the drag of the first.
    const handle = sheet.firstElementChild!
    const y = handle.getBoundingClientRect().top + 8
    const send = (type: string, clientY: number, pointerId = 1) =>
      handle.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: pointerId === 1, pointerId, buttons: type === 'pointerup' ? 0 : 1, clientX: 195, clientY }))
    send('pointerdown', y)
    for (let i = 1; i <= 10; i++) {
      send('pointermove', y - 20 * i)
      await wait(20)
    }
    await wait(100)
    const held = sheet.getBoundingClientRect().top
    send('pointerup', y, 2)
    await wait(250)
    await expect(sheet.getBoundingClientRect().top).toBeCloseTo(held, 0)
    send('pointerup', y - 200)
    await restsAt(sheet, 0.4)
    // Tab reaches a slot below the screen: the sheet opens up.
    for (let i = 0; i < 10; i++) await user.tab()
    await restsAt(sheet, 0.9)
    const focused = document.activeElement!.getBoundingClientRect()
    await expect(focused.bottom).toBeLessThanOrEqual(window.innerHeight)
    await dragHandle(sheet, 300)
    await restsAt(sheet, 0.4)
    await dragHandle(sheet, 200)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: 3000 })
  },
}

/** A quick flick goes by how far the finger went, the same each time. */
export const QuickFlick: Story = {
  name: 'Test: a quick flick reaches the same stop each time',
  globals: { viewport: 'phone' },
  parameters: SnapPointsOnPhone.parameters,
  render: () => (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild>
        <Button>Open picker</Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent snapPoints={[0.4, 0.6, 0.9]} defaultSnapPoint={0}>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Choose a slot</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>One slot is left.</ResponsiveModalBody>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
  play: async ({ canvasElement }) => {
    const user = userEvent.setup()
    for (let round = 0; round < 4; round++) {
      await user.click(within(canvasElement).getByRole('button', { name: 'Open picker' }))
      const sheet = await screen.findByRole('dialog', { name: 'Choose a slot' })
      await restsAt(sheet, 0.4)
      await dragHandle(sheet, -230, { steps: 3, hold: 0 })
      await wait(600)
      await restsAt(sheet, 0.6)
      await user.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: 3000 })
    }
  },
}

/** A touch on the handle does not bring back a sheet that slides out. */
export const TouchedWhileClosing: Story = {
  name: 'Test: a sheet touched while it closes still closes',
  globals: { viewport: 'phone' },
  parameters: SnapPointsOnPhone.parameters,
  render: WithSnapPoints.render,
  play: async ({ canvasElement }) => {
    const user = userEvent.setup()
    for (const by of [0, 40]) {
      await user.click(within(canvasElement).getByRole('button', { name: 'Open picker' }))
      const sheet = await screen.findByRole('dialog', { name: 'Choose a slot' })
      await restsAt(sheet, 0.4)
      await user.keyboard('{Escape}')
      await wait(50)
      await dragHandle(sheet, by)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: 3000 })
    }
  },
}

/** An app can close the sheet in the moment in which the finger lets go. */
export const ClosedAtRelease: Story = {
  name: 'Test: a sheet the app closes as the finger lets go still closes',
  globals: { viewport: 'phone' },
  parameters: SnapPointsOnPhone.parameters,
  render: function ClosedByApp() {
    const [open, setOpen] = React.useState(false)
    React.useEffect(() => {
      const close = () => setOpen(false)
      window.addEventListener('app-close', close)
      return () => window.removeEventListener('app-close', close)
    }, [])
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open picker</Button>
        <ResponsiveModal open={open} onOpenChange={setOpen}>
          <ResponsiveModalContent snapPoints={[0.4, 0.9]} defaultSnapPoint={0}>
            <ResponsiveModalHeader>
              <ResponsiveModalTitle>Choose a slot</ResponsiveModalTitle>
            </ResponsiveModalHeader>
            <ResponsiveModalBody>One slot is left.</ResponsiveModalBody>
          </ResponsiveModalContent>
        </ResponsiveModal>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const user = userEvent.setup()
    for (const closeFirst of [false, false, true, true]) {
      await user.click(within(canvasElement).getByRole('button', { name: 'Open picker' }))
      const sheet = await screen.findByRole('dialog', { name: 'Choose a slot' })
      await restsAt(sheet, 0.4)
      const handle = sheet.firstElementChild!
      const y = handle.getBoundingClientRect().top + 8
      const send = (type: string) =>
        handle.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, buttons: type === 'pointerup' ? 0 : 1, clientX: 195, clientY: y }))
      send('pointerdown')
      await wait(40)
      if (!closeFirst) send('pointerup')
      window.dispatchEvent(new Event('app-close'))
      if (closeFirst) send('pointerup')
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: 3000 })
    }
  },
}

/** An app can keep the sheet open, for example with unsaved changes. */
export const RefusedClose: Story = {
  name: 'Test: a sheet that may not close goes back',
  globals: { viewport: 'phone' },
  parameters: SnapPointsOnPhone.parameters,
  render: () => (
    <ResponsiveModal open onOpenChange={() => {}}>
      <ResponsiveModalContent>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Unsaved changes</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>
          <div className="h-ds-13">Save first.</div>
        </ResponsiveModalBody>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
  play: async () => {
    const sheet = await screen.findByRole('dialog', { name: 'Unsaved changes' })
    const gap = () => Math.abs(sheet.getBoundingClientRect().bottom - window.innerHeight)
    await waitFor(() => expect(gap()).toBeLessThan(1), { timeout: 3000 })
    await dragHandle(sheet, 180)
    await expect(gap()).toBeGreaterThan(100)
    await waitFor(() => expect(gap()).toBeLessThan(1), { timeout: 3000 })
  },
}

/** Without a drag the end of the list could not be reached from a low stop. */
export const SnapPointsWithoutDrag: Story = {
  name: 'Test: a sheet that cannot be dragged opens at its tallest stop',
  globals: { viewport: 'phone' },
  parameters: SnapPointsOnPhone.parameters,
  render: () => (
    <ResponsiveModal dismissable={false}>
      <ResponsiveModalTrigger asChild>
        <Button>Open picker</Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent snapPoints={[0.4, 0.9]} defaultSnapPoint={0}>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Choose a slot</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        <ResponsiveModalBody>One slot is left.</ResponsiveModalBody>
      </ResponsiveModalContent>
    </ResponsiveModal>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open picker' }))
    const sheet = await screen.findByRole('dialog', { name: 'Choose a slot' })
    await wait(1000)
    await expect((window.innerHeight - sheet.getBoundingClientRect().top) / window.innerHeight).toBeCloseTo(0.9, 2)
  },
}
