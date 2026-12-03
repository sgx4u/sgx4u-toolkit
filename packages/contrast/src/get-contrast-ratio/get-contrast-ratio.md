# `getContrastRatio`

Returns the WCAG 2.2 contrast ratio between a foreground and a background.

## Import

```ts
import { getContrastRatio } from "@sgx4u/contrast";
```

## Signature

```ts
function getContrastRatio(
    options: GetContrastRatioArgumentsType,
): number | undefined;
```

## Parameters

### `foreground`

- **Type:** `string | RgbColor`
- **Required:** yes
- **Default:**
- **Meaning:** The color drawn on top. A translucent foreground is composited over the background before the ratio is calculated.

### `background`

- **Type:** `string | RgbColor`
- **Required:** yes
- **Default:**
- **Meaning:** The color behind the foreground. A translucent background returns `undefined`, because the backdrop behind it is unknown.

## Examples

```ts
getContrastRatio({ foreground: "black", background: "white" });
// 21

getContrastRatio({ foreground: "white", background: "black" });
// 21

getContrastRatio({ foreground: "#777", background: "#777" });
// 1
```

## Edge cases

The ratio is `(lighter + 0.05) / (darker + 0.05)`. It is not rounded, so a value below a threshold fails that threshold. For opaque colors the ratio is symmetric, lies from 1 to 21, is 21 for black and white, and is 1 when both colors are the same. A translucent foreground is composited with straight alpha, `foreground * alpha + background * (1 - alpha)`, and the ratio uses that opaque result. A background whose alpha is below 1 returns `undefined`. An unrecognized color returns `undefined`. The argument is not modified. A value that is not a non-array object, or a color of the wrong type, throws `TypeError`. The message names the argument and the received value. No string throws.

## Related

- [`getRelativeLuminance`](../get-relative-luminance/get-relative-luminance.md) is the luminance of one color, before two colors are compared.
- [`meetsWcagContrast`](../meets-wcag-contrast/meets-wcag-contrast.md) reports whether this ratio meets an AA or AAA threshold.
