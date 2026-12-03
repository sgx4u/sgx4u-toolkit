---
"@sgx4u/contrast": minor
---

Summary: First release of @sgx4u/contrast, for WCAG 2.2 contrast between CSS colors.

Added: `parseColor` parses a CSS sRGB color into channels from 0 to 255 and an alpha from 0 to 1. An unrecognized color returns `undefined`.

Security: `parseColor` matches CSS numbers with a linear pattern, so a long invalid digit string with a trailing `e` is rejected without quadratic backtracking.

Fixed: `parseColor` and every function that reads a color string ignore only CSS whitespace (space, tab, line feed, carriage return, and form feed). A color with U+00A0, U+FEFF, a vertical tab, or another Unicode space around it or between components returned a color before, and now returns `undefined`, as a browser rejects it.

Added: `getRelativeLuminance` returns the WCAG 2.2 relative luminance of an sRGB color. An unrecognized color returns `undefined`.

Added: `getContrastRatio` returns the WCAG 2.2 contrast ratio between a foreground and a background. The ratio is not rounded. A translucent background returns `undefined`.

Added: `meetsWcagContrast` reports whether a foreground and background meet a WCAG 2.2 contrast threshold. The default is AA normal text, 4.5:1. Non-text has no AAA criterion, so AAA non-text uses 3:1.

Added: `getWcagContrastLevel` returns `"AAA"`, `"AA"`, or `"fail"` for the strongest WCAG 2.2 level the pair meets.

Added: `getNearestPassingColor` returns the nearest lowercase `#rrggbb` whose contrast meets the same threshold. It searches OKLCH lightness and reduces chroma to stay inside sRGB. When neither black nor white can reach the threshold, it returns `undefined`.

Added: `RgbColor`, `WcagContrastLevelType`, `WcagContrastUsageType`, and `WcagContrastRatingType` describe a color and the WCAG level, usage, and rating.

Changed: `parseColor` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `parseColor` now throws `parseColor: expected "value" to be a string, but received a function named parse.` Other thrown errors in the package use the same shape, including paths such as `foreground` and `color.alpha`.

Fixed: `getContrastRatio`, `meetsWcagContrast`, `getWcagContrastLevel`, and
`getNearestPassingColor` now throw `TypeError` when `options` is an array,
with the same message as for any other non-object. They previously treated
an array as an options object and then threw about a missing `foreground`,
and `meetsWcagContrast` and `getWcagContrastLevel` attributed that error to
`getContrastRatio`. `getRelativeLuminance` now throws that `color` is not a
string or an RGB color when it receives an array, instead of complaining
that the array's channels are not numbers.

Changed: `meetsWcagContrast`, `getWcagContrastLevel`, `RgbColor`, `WcagContrastLevelType`, `WcagContrastUsageType`, and `WcagContrastRatingType` now write abbreviations as ordinary words. The rating strings `"AA"`, `"AAA"`, and `"fail"` are unchanged.
