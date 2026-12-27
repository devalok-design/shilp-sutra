/**
 * Vendored from @radix-ui/react-use-escape-keydown
 * @see ../LICENSE
 */

import * as React from 'react';
import { useCallbackRef } from './react-use-callback-ref';

function useEscapeKeydown(
  onEscapeKeyDownProp?: (event: KeyboardEvent) => void,
  ownerDocument: Document = globalThis?.document,
) {
  const onEscapeKeyDown = useCallbackRef(onEscapeKeyDownProp);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // shilp-sutra: the Escape that drops a half-typed word in a typing helper (IME)
      // belongs to the helper, not to the dialog or menu around the field.
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        onEscapeKeyDown(event);
      }
    };
    ownerDocument.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => ownerDocument.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [onEscapeKeyDown, ownerDocument]);
}

export { useEscapeKeydown };
