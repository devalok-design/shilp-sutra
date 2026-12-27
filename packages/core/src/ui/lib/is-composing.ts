import type * as React from 'react'

/**
 * Whether a key belongs to a typing helper (an input method for Hindi, Japanese
 * and others) that is still building a word. Its Enter commits the word, its
 * arrows move in the helper's own list and its Escape drops the word, so a field
 * must not save, pick or close on them.
 *
 * Chrome and Firefox set `isComposing`; Safari reports keyCode 229.
 */
export function isComposing(event: KeyboardEvent | React.KeyboardEvent): boolean {
  const native = 'nativeEvent' in event ? event.nativeEvent : event
  return native.isComposing || native.keyCode === 229
}
