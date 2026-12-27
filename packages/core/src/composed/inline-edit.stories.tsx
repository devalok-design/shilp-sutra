import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect, waitFor } from 'storybook/test'
import { InlineEdit } from './inline-edit'

const meta: Meta<typeof InlineEdit> = {
  title: 'Components/Forms/InlineEdit',
  component: InlineEdit,
  tags: ['autodocs', 'stable'],
  parameters: {
    layout: 'centered',
  },
}
export default meta
type Story = StoryObj<typeof InlineEdit>

function HeadingDemo() {
  const [value, setValue] = useState('Sprint Planning Q2')
  return <InlineEdit value={value} onSave={setValue} textClassName="text-ds-lg font-semibold" />
}

export const Default: Story = {
  parameters: { chromatic: { delay: 500 } },
  render: () => <HeadingDemo />,
  name: 'Heading (click to edit)',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const textbox = canvas.getByRole('textbox')
    // Verify initial text
    await expect(textbox).toHaveTextContent('Sprint Planning Q2')
    // Click to focus and enter edit mode
    await userEvent.click(textbox)
    await waitFor(() => expect(textbox).toHaveFocus())
  },
}

function BodyTextDemo() {
  const [value, setValue] = useState('A short description that you can edit inline.')
  return <InlineEdit value={value} onSave={setValue} textClassName="text-ds-md" />
}

export const BodyText: Story = {
  render: () => <BodyTextDemo />,
}

function WithPlaceholderDemo() {
  const [value, setValue] = useState('')
  return (
    <InlineEdit
      value={value}
      onSave={setValue}
      placeholder="Add a title..."
      textClassName="text-ds-lg font-semibold"
    />
  )
}

export const WithPlaceholder: Story = {
  render: () => <WithPlaceholderDemo />,
  play: async ({ canvasElement }) => {
    const textbox = within(canvasElement).getByRole('textbox')
    // The hint is painted, takes up room, and is not part of the text.
    await waitFor(() =>
      expect(getComputedStyle(textbox, '::before').content).toBe('"Add a title..."'),
    )
    await expect(textbox.textContent).toBe('')
    await expect(textbox.getBoundingClientRect().width).toBeGreaterThan(50)
  },
}

function AsyncSaveDemo() {
  const [value, setValue] = useState('Click me, edit, then press Enter')
  return (
    <InlineEdit
      value={value}
      onSave={async (newVal) => {
        await new Promise((r) => setTimeout(r, 1000))
        setValue(newVal)
      }}
      textClassName="text-ds-md"
    />
  )
}

export const AsyncSave: Story = {
  render: () => <AsyncSaveDemo />,
  name: 'Async Save (1s delay)',
}

export const ReadOnly: Story = {
  render: () => (
    <InlineEdit
      value="This field cannot be edited"
      onSave={() => {}}
      readOnly
      textClassName="text-ds-md"
    />
  ),
}

function MaxLengthDemo() {
  const [value, setValue] = useState('Limited to 20 chars')
  return (
    <InlineEdit
      value={value}
      onSave={setValue}
      maxLength={20}
      textClassName="text-ds-md"
    />
  )
}

export const MaxLength: Story = {
  render: () => <MaxLengthDemo />,
  name: 'Max Length (20 chars)',
}
