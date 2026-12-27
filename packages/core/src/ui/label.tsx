'use client'

import * as LabelPrimitive from '@primitives/react-label'
import * as React from 'react'

import { useFormField } from './form'
import { slotContent } from './lib/slot-content'
import { cn } from './lib/utils'

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
  required?: boolean
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, required, children, htmlFor, id, asChild, ...props }, ref) => {
  const fieldCtx = useFormField()
  // Explicit htmlFor wins; otherwise fall back to FormField's inputId.
  const resolvedHtmlFor = htmlFor ?? fieldCtx.inputId
  // Adopt the field's labelId so non-labellable controls (Combobox div) can point
  // aria-labelledby at this label. Explicit id wins.
  const resolvedId = id ?? fieldCtx.labelId
  const resolvedRequired = required ?? fieldCtx.required
  const classes = cn(
    'font-sans text-body-md font-medium text-surface-fg leading-normal transition-opacity duration-fast-01 ease-productive-standard peer-disabled:opacity-action-disabled',
    className,
  )
  return (
    <LabelPrimitive.Root
      ref={ref}
      id={resolvedId}
      htmlFor={resolvedHtmlFor}
      // leading-normal keeps wrapped lines apart (Hindi above all). The first line
      // stays one font size high, so a label on one line takes the space it always
      // took. No negative margin for that: it would beat a parent's `space-y-*`. A
      // text size or line height in `className` replaces both. Firefox does not make
      // a first line lower than the rest, so there every line stays one font size.
      // `first-line` does not apply to a flex or grid label either.
      className={cn(
        classes,
        classes.split(' ').includes('leading-normal') &&
          (/(^|\s)(inline-)?(flex|grid)(\s|$)/.test(classes)
            ? 'leading-none'
            : 'first-line:leading-none supports-[-moz-appearance:none]:leading-none'),
      )}
      asChild={asChild}
      {...props}
    >
      {slotContent(asChild, children, (content) => (
        <>
          {content}
          {resolvedRequired && (
            <span className="text-error-11 ml-ds-01" aria-hidden="true">*</span>
          )}
        </>
      ))}
    </LabelPrimitive.Root>
  )
})
Label.displayName = LabelPrimitive.Root.displayName

export { Label }
