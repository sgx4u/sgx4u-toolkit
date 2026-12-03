# Function reference

Every export of `@sgx4u/contrast`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object. Optional fields show their default in the parameters column.

## Parsing

| Function                                         | Parameters      | Returns                                       | Description                                                                   |
| ------------------------------------------------ | --------------- | --------------------------------------------- | ----------------------------------------------------------------------------- |
| [`parseColor`](./src/parse-color/parse-color.md) | `value: string` | `(RgbColor & { alpha: number }) \| undefined` | Parses a CSS sRGB color into channels from 0 to 255 and an alpha from 0 to 1. |

`RgbColor` is `{ red: number; green: number; blue: number; alpha?: number }`. `alpha` defaults to `1` when a contrast function reads a color object.

## Luminance and contrast

| Function                                                                         | Parameters                                                           | Returns               | Description                                                                |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------- |
| [`getRelativeLuminance`](./src/get-relative-luminance/get-relative-luminance.md) | `color: string \| RgbColor`                                          | `number \| undefined` | Returns the WCAG 2.2 relative luminance of an sRGB color.                  |
| [`getContrastRatio`](./src/get-contrast-ratio/get-contrast-ratio.md)             | `{ foreground: string \| RgbColor, background: string \| RgbColor }` | `number \| undefined` | Returns the WCAG 2.2 contrast ratio between a foreground and a background. |

## WCAG checks

`level` defaults to `"AA"`. `usage` defaults to `"normal-text"`.

`WcagContrastLevelType` is `"AA" | "AAA"`.

`WcagContrastUsageType` is `"normal-text" | "large-text" | "non-text"`.

`WcagContrastRatingType` is `"AAA" | "AA" | "fail"`.

Large text is at least 18pt, or at least 14pt and bold. Non-text contrast has no AAA criterion, so AAA non-text uses the same 3:1 threshold as AA.

| Function                                                                                 | Parameters                                                                                                                                                | Returns                               | Description                                                                                    |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`meetsWcagContrast`](./src/meets-wcag-contrast/meets-wcag-contrast.md)                  | `{ foreground: string \| RgbColor, background: string \| RgbColor, level?: WcagContrastLevelType = "AA", usage?: WcagContrastUsageType = "normal-text" }` | `boolean \| undefined`                | Reports whether a foreground and background meet a WCAG 2.2 contrast threshold.                |
| [`getWcagContrastLevel`](./src/get-wcag-contrast-level/get-wcag-contrast-level.md)       | `{ foreground: string \| RgbColor, background: string \| RgbColor, usage?: WcagContrastUsageType = "normal-text" }`                                       | `WcagContrastRatingType \| undefined` | Returns the strongest WCAG 2.2 contrast level a foreground and background meet.                |
| [`getNearestPassingColor`](./src/get-nearest-passing-color/get-nearest-passing-color.md) | `{ foreground: string \| RgbColor, background: string \| RgbColor, level?: WcagContrastLevelType = "AA", usage?: WcagContrastUsageType = "normal-text" }` | `string \| undefined`                 | Returns the nearest sRGB color whose contrast against the background meets the WCAG threshold. |
