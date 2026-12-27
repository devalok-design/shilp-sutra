import type { TryValues } from '@/lib/try-fields'

/** One thing that the example told your code, such as `onSort("amount", "desc")`. */
export type TryEvent = { name: string; detail?: string }
export type Report = (event: TryEvent) => void

/** The page to its phone frame, and back. Both sides also check the origin and the sender. */
export type FrameMessage =
  | { source: 'shilp-try'; type: 'ready' }
  | { source: 'shilp-try'; type: 'values'; values: TryValues }
  | { source: 'shilp-try'; type: 'event'; event: TryEvent }

export function isFrameMessage(data: unknown): data is FrameMessage {
  return typeof data === 'object' && data !== null && (data as { source?: unknown }).source === 'shilp-try'
}
