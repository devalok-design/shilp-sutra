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
