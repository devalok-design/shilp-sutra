import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect, waitFor } from 'storybook/test'
import * as React from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from './sheet'
import { Button } from './button'
import { focusWithRing, overlaps, ringBox, ringTestStory } from '#.storybook/focus-ring'
import { Input } from './input'
import { Label } from './label'

const meta: Meta<typeof Sheet> = {
  title: 'Components/Overlays/Sheet',
  component: Sheet,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof Sheet>

export const Right: Story = {
  parameters: { chromatic: { delay: 500 } },
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open Sheet (Right)</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit Profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here. Click save when done.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-ds-04 py-ds-04">
          <div className="flex flex-col gap-ds-02">
            <Label htmlFor="sheet-name">Name</Label>
            <Input id="sheet-name" defaultValue="Pedro Duarte" />
          </div>
          <div className="flex flex-col gap-ds-02">
            <Label htmlFor="sheet-username">Username</Label>
            <Input id="sheet-username" defaultValue="@peduarte" />
          </div>
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="ghost">Cancel</Button>
          </SheetClose>
          <Button variant="solid">Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /open sheet \(right\)/i }))
    const body = within(document.body)
    await waitFor(() => expect(body.getByText('Edit Profile')).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByText('Edit Profile')).toBeNull())
  },
}

export const Left: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open Sheet (Left)</Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Browse sections of the application.</SheetDescription>
        </SheetHeader>
        <div className="py-ds-04 flex flex-col gap-ds-02">
          <Button variant="ghost" className="justify-start">Dashboard</Button>
          <Button variant="ghost" className="justify-start">Projects</Button>
          <Button variant="ghost" className="justify-start">Team</Button>
          <Button variant="ghost" className="justify-start">Settings</Button>
        </div>
      </SheetContent>
    </Sheet>
  ),
}

export const Top: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open Sheet (Top)</Button>
      </SheetTrigger>
      <SheetContent side="top">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
          <SheetDescription>You have 3 unread notifications.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ),
}

export const Bottom: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open Sheet (Bottom)</Button>
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Cookie Preferences</SheetTitle>
          <SheetDescription>
            Manage your cookie settings. You can enable or disable different types of cookies below.
          </SheetDescription>
        </SheetHeader>
        <SheetFooter className="mt-ds-04">
          <SheetClose asChild>
            <Button variant="ghost">Decline All</Button>
          </SheetClose>
          <Button variant="solid">Accept All</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
}

export const MobileBottomSheet: Story = {
  globals: { viewport: 'mobile' },
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline">Open Sheet</Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Mobile Bottom Sheet</SheetTitle>
            <SheetDescription>
              On mobile, this right-side sheet becomes a bottom sheet with swipe-to-dismiss.
            </SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    )
  },
}

/**
 * Below 640px the footer stacks its buttons. The focused button's ring must
 * not run into the button next to it (they used to touch, with no gap).
 */
export const TestFooterFocusRing: Story = {
  ...ringTestStory,
  name: 'Test: stacked footer focus ring',
  // MINIMAL_VIEWPORTS 'mobile2' = 414x896: Vitest resizes the browser to it.
  parameters: { ...ringTestStory.parameters, viewport: { defaultViewport: 'mobile2' } },
  render: Bottom.render,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open Sheet (Bottom)' }))
    const body = within(document.body)
    const focused = await body.findByRole('button', { name: 'Decline All' })
    const other = body.getByRole('button', { name: 'Accept All' })
    await focusWithRing(focused)
    // Precondition: the phone layout, buttons stacked with the other one above.
    await expect(other.getBoundingClientRect().bottom).toBeLessThanOrEqual(focused.getBoundingClientRect().top + 0.5)
    await waitFor(() => expect(overlaps(ringBox(focused), other.getBoundingClientRect())).toBe(false), { timeout: 2000 })
  },
}
