import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'
import { expect, userEvent, waitFor,within } from 'storybook/test'

import { focusWithRing, overlaps, ringBox, ringTestStory } from '#.storybook/focus-ring'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'
import { Button } from './button'

const meta: Meta<typeof AlertDialog> = {
  title: 'Components/Feedback/AlertDialog',
  component: AlertDialog,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof AlertDialog>

export const Default: Story = {
  parameters: { chromatic: { delay: 500 } },
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="solid">Open Alert Dialog</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: /open alert dialog/i })
    await userEvent.click(trigger)
    const body = within(document.body)
    await waitFor(() => {
      const dialog = body.getByRole('alertdialog')
      expect(dialog).toBeVisible()
      expect(within(dialog).getByText('Are you absolutely sure?')).toBeVisible()
    })
  },
}

export const MobileResponsive: Story = {
  globals: { viewport: 'mobile' },
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="solid">Open Alert</Button>
        </AlertDialogTrigger>
        <AlertDialogContent responsive>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm action</AlertDialogTitle>
            <AlertDialogDescription>
              On a phone this slides up from the bottom and takes only the room it needs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  },
}

export const Destructive: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="solid" color="error">Delete Item</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this item?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the selected item. This action cannot be
            reversed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className="bg-error-9 text-accent-fg hover:bg-error-9">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

const phone390 = {
  viewport: {
    defaultViewport: 'phone390',
    options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '760px' } } },
  },
}

const openSettled = async (canvasElement: HTMLElement) => {
  await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open Alert' }))
  const dialog = await within(document.body).findByRole('alertdialog')
  await waitFor(() => expect(Math.abs(dialog.getBoundingClientRect().bottom - window.innerHeight)).toBeLessThan(1), { timeout: 3000 })
  return dialog
}

/** A short question takes only the room it needs, at the bottom of the screen. */
export const ShortQuestionOnPhone: Story = {
  name: 'Test: a short question on a phone',
  parameters: phone390,
  render: MobileResponsive.render,
  play: async ({ canvasElement }) => {
    const box = (await openSettled(canvasElement)).getBoundingClientRect()
    await expect(box.height).toBeLessThan(window.innerHeight / 2)
    await expect(box.left).toBe(0)
    await expect(box.width).toBe(document.documentElement.clientWidth)
  },
}

/** Stacked buttons fill the row, a wrapped Button as much as a plain one. */
export const StackedButtonsFillTheRow: Story = {
  name: 'Test: stacked buttons fill the row',
  parameters: phone390,
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="solid">Open Alert</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete this task?</AlertDialogTitle>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button color="error">Delete task</Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    const dialog = within(await openSettled(canvasElement))
    const width = (name: string) => dialog.getByRole('button', { name }).getBoundingClientRect().width
    await expect(width('Cancel')).toBe(342)
    await expect(width('Delete task')).toBe(342)
  },
}

/** A long one stops at 85% of the screen and scrolls, so every line and button can be reached. */
export const LongQuestionOnPhone: Story = {
  name: 'Test: a long question on a phone',
  parameters: phone390,
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="solid">Open Alert</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            {'Its tasks, files and messages go with it, for everyone on the project. '.repeat(30)}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    const dialog = await openSettled(canvasElement)
    await expect(dialog.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight * 0.85 + 1)
    await expect(dialog.scrollTop).toBe(0)
    dialog.scrollTop = dialog.scrollHeight
    const cancel = within(dialog).getByRole('button', { name: 'Cancel' })
    await expect(cancel.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight)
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
  render: MobileResponsive.render,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open Alert' }))
    const body = within(document.body)
    const focused = await body.findByRole('button', { name: 'Cancel' })
    const other = body.getByRole('button', { name: 'Continue' })
    await focusWithRing(focused)
    // Precondition: the phone layout, buttons stacked with the other one above.
    await expect(other.getBoundingClientRect().bottom).toBeLessThanOrEqual(focused.getBoundingClientRect().top + 0.5)
    await waitFor(() => expect(overlaps(ringBox(focused), other.getBoundingClientRect())).toBe(false), { timeout: 2000 })
  },
}

/** A long button label on a phone wraps inside the dialog instead of widening it. */
export const LongActionOnPhone: Story = {
  name: 'Test: a long button wraps on a phone',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this client?</AlertDialogTitle>
          <AlertDialogDescription>They lose access today.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Remove the client, archive every project they can see and email the team</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument
    const dialog = await within(doc.body).findByRole('alertdialog')
    const action = within(dialog).getByRole('button', { name: /Remove the client/ })
    await waitFor(() => {
      const screen = doc.documentElement.clientWidth
      expect(dialog.scrollWidth).toBeLessThanOrEqual(screen)
      expect(action.getBoundingClientRect().right).toBeLessThanOrEqual(screen)
    })
    const text = doc.createRange()
    text.selectNodeContents(action)
    await expect(text.getBoundingClientRect().height).toBeLessThanOrEqual(action.getBoundingClientRect().height)
    await expect(within(dialog).getByRole('button', { name: 'Cancel' }).getBoundingClientRect().height).toBeCloseTo(40, 0)
  },
}
