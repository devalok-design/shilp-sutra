import * as React from 'react'

import { useFormField } from '../../ui/form'

type TriggerProps = React.ComponentPropsWithoutRef<'button'>

/**
 * ARIA wiring between a picker's trigger button and the FormField around it.
 * Spread `triggerProps` after the caller's props: a caller's own id, name,
 * description or aria-invalid is already resolved in it and wins.
 */
export function usePickerField(
  props: TriggerProps,
  {
    label,
    fieldLabel,
  }: {
    /** The trigger's name on its own, e.g. "Change date, Jul 24, 2026". */
    label: string
    /** What follows the field label in the name, e.g. "Jul 24, 2026". */
    fieldLabel: string
  },
) {
  const field = useFormField()
  const autoId = React.useId()
  const id = props.id ?? (field.labelId ? autoId : undefined)
  const requiredHintId = field.required ? `${autoId}-required` : undefined
  // The trigger shows its value as text, so the field label must not replace
  // it: name the button by the label followed by the button's own aria-label.
  const namedByField = !!field.labelId && !props['aria-label'] && !props['aria-labelledby']

  return {
    /**
     * Render `<span hidden id={requiredHintId}>Required</span>` in the trigger
     * when set. `aria-required` is not allowed on a button, so the required
     * state is part of the description instead.
     */
    requiredHintId,
    triggerProps: {
      id,
      'aria-label': props['aria-label'] ?? (namedByField ? fieldLabel : label),
      'aria-labelledby': namedByField ? `${field.labelId} ${id}` : props['aria-labelledby'],
      'aria-describedby':
        props['aria-describedby'] ??
        ([field.helperTextId, requiredHintId].filter(Boolean).join(' ') || undefined),
      'aria-invalid': props['aria-invalid'] ?? (field.state === 'error' || undefined),
    } satisfies TriggerProps,
  }
}
