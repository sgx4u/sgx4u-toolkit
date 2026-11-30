# `isHSLColor`

Reports whether `value` is a CSS Color Level 4 `hsl()` or `hsla()` color.

## Import

```ts
import { isHSLColor } from "@sgx4u/string";
```

## Signature

```ts
function isHSLColor(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isHSLColor("value");
// false
```

## Edge cases

A non-string returns `false`.

