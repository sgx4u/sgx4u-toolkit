# `getRelativeLuminance`

Returns the WCAG 2.2 relative luminance of an sRGB color.

## Import

```ts
import { getRelativeLuminance } from "@sgx4u/contrast";
```

## Signature

```ts
function getRelativeLuminance(color: string | RgbColor): number | undefined;
```

## Parameters

### `color`

- **Type:** `string | RgbColor`
- **Required:** yes
- **Default:**
- **Meaning:** A CSS color string or an sRGB object. Channels are 0 to 255. A missing `alpha` is 1. Alpha does not change the luminance.

## Examples

```ts
getRelativeLuminance("#000000");
// 0

getRelativeLuminance("#ffffff");
// 1

getRelativeLuminance({ red: 255, green: 0, blue: 0, alpha: 1 });
// 0.2126
```

## Edge cases

Black is 0 and white is 1. The result is not rounded. Each channel is divided by 255, then linearized with the sRGB threshold 0.04045: at or below that, divide by 12.92, otherwise apply `((channel + 0.055) / 1.055) ** 2.4`. The luminance is `0.2126 R + 0.7152 G + 0.0722 B`. An unrecognized string, or a channel outside 0 to 255, or a non-finite channel, returns `undefined`. A value that is not a string or a non-array RGB color object throws `TypeError`. The message names `color` and the received value. Alpha is ignored, so `transparent` has luminance 0. The color object is not modified.

## Related

- [`parseColor`](../parse-color/parse-color.md) returns the channels this function reads from a string.
- [`getContrastRatio`](../get-contrast-ratio/get-contrast-ratio.md) compares the luminance of two colors.
