import { useSyncExternalStore } from 'react'

const never = () => () => {}

/** False on the server and in the first render, so that "today" can wait for the visitor's clock. */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false)
}
