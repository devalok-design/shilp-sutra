import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { CommandBar } from '../ai/command-bar'
import { Autocomplete } from '../ui/autocomplete'
import { Combobox } from '../ui/combobox'
import { DataTable } from '../ui/data-table'
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog'
import { CommandPalette } from './command-palette'
import { InlineEdit } from './inline-edit'
import { MultiSelectPopover } from './multi-select-popover'
import { RichTextEditor } from './rich-text-editor'

// A typing helper (an input method for Hindi, Japanese and others) is still
// building a word: its keys are not for the field. Safari sends keyCode 229
// instead of `isComposing`. Each test ends with the same key without a helper,
// so it cannot pass because the key does nothing at all.
const helpers = [
  ['isComposing', { isComposing: true }],
  ['keyCode 229', { keyCode: 229 }],
] as const

const options = [
  { value: 'a', label: 'Asha' },
  { value: 'b', label: 'Bina' },
]

describe.each(helpers)('keys of a typing helper (%s)', (_name, helper) => {
  it('the link field in RichTextEditor does not close', async () => {
    render(<RichTextEditor />)
    fireEvent.click(await screen.findByRole('button', { name: 'Link' }))
    const field = screen.getByPlaceholderText('https://...')
    fireEvent.keyDown(field, { key: 'Escape', ...helper })
    expect(field).toBeInTheDocument()
    fireEvent.keyDown(field, { key: 'Escape' })
    expect(field).not.toBeInTheDocument()
  })

  it('InlineEdit does not save or cancel', async () => {
    const onSave = vi.fn()
    render(<InlineEdit value="Old" onSave={onSave} aria-label="Title" />)
    const field = screen.getByRole('textbox')
    await userEvent.click(field)
    field.textContent = 'नमस्'
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    fireEvent.keyDown(field, { key: 'Escape', ...helper })
    expect(onSave).not.toHaveBeenCalled()
    expect(field).toHaveTextContent('नमस्')
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSave).toHaveBeenCalledWith('नमस्')
  })

  it('Autocomplete does not pick or move', async () => {
    const onValueChange = vi.fn()
    render(<Autocomplete options={options} onValueChange={onValueChange} />)
    const field = screen.getByRole('combobox')
    await userEvent.click(field)
    fireEvent.keyDown(field, { key: 'ArrowDown' })
    fireEvent.keyDown(field, { key: 'ArrowDown', ...helper })
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith(options[0])
  })

  it('Combobox does not pick or close', async () => {
    const onValueChange = vi.fn()
    render(<Combobox options={options} onValueChange={onValueChange} searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox'))
    const field = screen.getByPlaceholderText('Search')
    await userEvent.type(field, 'bin')
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    fireEvent.keyDown(field, { key: 'Escape', ...helper })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field).toBeInTheDocument()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith('b')
  })

  it('MultiSelectPopover does not tick', async () => {
    const onValueChange = vi.fn()
    render(
      <MultiSelectPopover items={[{ id: 'a', label: 'Asha' }]} value={[]} onValueChange={onValueChange}>
        <button>People</button>
      </MultiSelectPopover>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'People' }))
    const field = screen.getByRole('textbox')
    fireEvent.keyDown(field, { key: 'ArrowDown' })
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith(['a'])
  })

  it('CommandPalette does not run a command or close', () => {
    const onSelect = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <CommandPalette open onOpenChange={onOpenChange} groups={[{ label: 'Go', items: [{ id: 'a', label: 'Asha', onSelect }] }]} />,
    )
    const field = screen.getByRole('combobox')
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    fireEvent.keyDown(field, { key: 'Escape', ...helper })
    expect(onSelect).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('CommandBar does not send', async () => {
    const onSubmit = vi.fn()
    render(<CommandBar onSubmit={onSubmit} />)
    const field = screen.getByRole('combobox')
    await userEvent.type(field, 'नमस्')
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('नमस्')
  })

  it('a DataTable cell does not save or cancel', async () => {
    const onCellEdit = vi.fn()
    render(<DataTable columns={[{ accessorKey: 'name', header: 'Name' }]} data={[{ name: 'Asha' }]} editable onCellEdit={onCellEdit} />)
    await userEvent.dblClick(screen.getByText('Asha'))
    const field = screen.getByLabelText('Edit cell value')
    fireEvent.change(field, { target: { value: 'आशा' } })
    fireEvent.keyDown(field, { key: 'Enter', ...helper })
    fireEvent.keyDown(field, { key: 'Escape', ...helper })
    expect(onCellEdit).not.toHaveBeenCalled()
    expect(field).toBeInTheDocument()
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onCellEdit).toHaveBeenCalledWith(0, 'name', 'आशा')
  })

  it('a Dialog around the field stays open', () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Rename</DialogTitle>
          <input aria-label="Name" />
        </DialogContent>
      </Dialog>,
    )
    const field = screen.getByLabelText('Name')
    fireEvent.keyDown(field, { key: 'Escape', ...helper })
    expect(onOpenChange).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
