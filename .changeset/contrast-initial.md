---
"@sgx4u/contrast": minor
---

Summary: First release of @sgx4u/contrast, for WCAG 2.2 contrast between CSS colors.

Added: `parseColor` parses a CSS sRGB color into channels from 0 to 255 and an alpha from 0 to 1. An unrecognized color returns `undefined`.

Added: `getRelativeLuminance` returns the WCAG 2.2 relative luminance of an sRGB color. An unrecognized color returns `undefined`.
