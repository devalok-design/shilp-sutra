/**
 * The mark for a picked row in a list: a thin accent edge at the row's start,
 * with no fill, the same as a picked table row. It is a background image, so
 * the hover grey and the focus ring still show, and nothing moves.
 *
 * `full` is for rows that touch each other. `short` is for rounded rows, where
 * a full edge would be cut by the corners.
 */
const BASE =
  'bg-[linear-gradient(var(--color-accent-9),var(--color-accent-9))] bg-no-repeat bg-left rtl:bg-right forced-colors:outline forced-colors:outline-1'

export const PICKED_EDGE = {
  full: `${BASE} bg-[length:3px_100%]`,
  short: `${BASE} bg-[length:3px_1rem]`,
} as const
