# `isRGBColor`

Reports whether `value` is a CSS Color Level 4 `rgb()` or `rgba()` color.

## Import

```ts
import { isRGBColor } from "@sgx4u/string";
```

## Signature

```ts
function isRGBColor(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isRGBColor("value");
// false
```

## Edge cases

A non-string returns `false`.

