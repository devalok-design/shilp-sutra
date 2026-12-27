'use client'

import * as React from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/**
 * Whether the device has a network connection. It changes as soon as the browser notices.
 *
 * `false` is certain: nothing can be sent. `true` only means that there is a network, not
 * that your server answers, so a save can still fail and still needs its own message.
 *
 * SSR-safe: `true` on the server and during hydration.
 */
export function useOnline(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  )
}
