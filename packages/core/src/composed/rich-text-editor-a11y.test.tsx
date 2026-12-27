import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FormField, FormHelperText } from '../ui/form'
import { Label } from '../ui/label'
import { RichTextEditor, RichTextViewer } from './rich-text-editor'

describe('RichTextEditor for screen readers', () => {
  it('takes its name from the placeholder, then from aria-label', () => {
    const { rerender } = render(<RichTextEditor placeholder="Write the brief" />)
    expect(screen.getByRole('textbox', { name: 'Write the brief' })).toHaveAttribute('aria-multiline', 'true')
    rerender(<RichTextEditor placeholder="Write the brief" aria-label="Project brief" />)
    expect(screen.getByRole('textbox', { name: 'Project brief' })).toBeInTheDocument()
  })

  it('takes its name, help text and error from a FormField', () => {
    render(
      <FormField state="error" required>
        <Label>Scope</Label>
        <RichTextEditor />
        <FormHelperText>Say what is included.</FormHelperText>
      </FormField>,
    )
    const box = screen.getByRole('textbox', { name: /Scope/ })
    expect(box).toHaveAccessibleDescription('Say what is included.')
    expect(box).toBeInvalid()
    expect(box).toBeRequired()
  })

  it('keeps the placeholder as its name in a FormField without a Label', () => {
    render(
      <FormField>
        <RichTextEditor placeholder="Write the brief" />
      </FormField>,
    )
    expect(screen.getByRole('textbox', { name: 'Write the brief' })).toBeInTheDocument()
  })

  it('is not required with aria-required="false"', () => {
    render(<RichTextEditor aria-required="false" />)
    expect(screen.getByRole('textbox')).not.toBeRequired()
  })

  it('is not a field when it is read only', () => {
    const { rerender } = render(<RichTextEditor editable={false} content="<p>Hello</p>" />)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    rerender(<RichTextEditor editable content="<p>Hello</p>" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('contenteditable', 'true')
    rerender(<RichTextEditor editable={false} content="<p>Hello</p>" />)
    expect(screen.getByText('Hello').closest('[contenteditable]')).toHaveAttribute('contenteditable', 'false')
  })

  it('shows a RichTextViewer as text', () => {
    render(<RichTextViewer content="<p>Hello</p>" />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})
