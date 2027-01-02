/**
 * How the current or picked item is marked. The words are always heavier.
 *
 * - `icon`: nothing else, so give the item a filled icon while it is current
 * - `block`: a grey block
 * - `dot`: a small accent dot at the end
 * - `tick`: a tick at the end
 *
 * The value ends up in a `data-selected-mark` attribute, and the nearest one
 * above an item counts. Put the attribute on `<html>` to set a whole app.
 */
export type SelectedMark = 'icon' | 'block' | 'dot' | 'tick'

/**
 * The colour of the current or picked item's words and icon.
 *
 * - `neutral`: the normal text colour
 * - `accent`: the accent colour of the theme
 *
 * It works beside `SelectedMark`, through a `data-selected-color` attribute in
 * the same way.
 */
export type SelectedColor = 'neutral' | 'accent'
