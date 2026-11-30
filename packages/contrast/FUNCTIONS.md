# Function reference

Every export of `@sgx4u/contrast`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object. Optional fields show their default in the parameters column.

## Parsing

| Function                                         | Parameters      | Returns                                       | Description                                                                   |
| ------------------------------------------------ | --------------- | --------------------------------------------- | ----------------------------------------------------------------------------- |
| [`parseColor`](./src/parse-color/parse-color.md) | `value: string` | `(RGBColor & { alpha: number }) \| undefined` | Parses a CSS sRGB color into channels from 0 to 255 and an alpha from 0 to 1. |

`RGBColor` is `{ red: number; green: number; blue: number; alpha?: number }`. `alpha` defaults to `1` when a contrast function reads a color object.

## Luminance and contrast

| Function                                                                         | Parameters                                                           | Returns               | Description                                                                |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------- |
| [`getRelativeLuminance`](./src/get-relative-luminance/get-relative-luminance.md) | `color: string \| RGBColor`                                          | `number \| undefined` | Returns the WCAG 2.2 relative luminance of an sRGB color.                  |
| [`getContrastRatio`](./src/get-contrast-ratio/get-contrast-ratio.md)             | `{ foreground: string \| RGBColor, background: string \| RGBColor }` | `number \| undefined` | Returns the WCAG 2.2 contrast ratio between a foreground and a background. |
