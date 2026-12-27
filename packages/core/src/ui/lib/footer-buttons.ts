/**
 * Buttons in a dialog or sheet footer wrap on a phone instead of making the page
 * wider than the screen. Keyed on Button's own height classes, so a button that
 * fits on one line keeps its height, and so does one with a height of its own.
 * `h-fit` and not `h-auto`: a footer laid out as a grid stretches auto heights.
 */
export const footerButtonsWrap = [
  'max-sm:[&_button]:whitespace-normal',
  // Button gives its wrapper a width in whole pixels. A label of 128.2px then gets
  // 128px and would wrap for nothing.
  'max-sm:[&_span[style*=width]:has(>button)]:w-auto!',
  'max-sm:[&_button.h-ds-sm]:h-fit max-sm:[&_button.h-ds-sm]:min-h-ds-sm max-sm:[&_button.h-ds-sm]:py-ds-02',
  'max-sm:[&_button.h-ds-md]:h-fit max-sm:[&_button.h-ds-md]:min-h-ds-md max-sm:[&_button.h-ds-md]:py-ds-02',
  'max-sm:[&_button.h-ds-lg]:h-fit max-sm:[&_button.h-ds-lg]:min-h-ds-lg max-sm:[&_button.h-ds-lg]:py-ds-02',
].join(' ')
