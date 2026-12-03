# `isHexColor`

Reports whether `value` is a hexadecimal color.

## Import

```ts
import { isHexColor } from "@sgx4u/string";
```

## Signature

```ts
function isHexColor(value: unknown): boolean;
function isHexColor(options: IsHexColorOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `allowShort`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, `#RGB` and `#RGBA` are accepted.

### `allowAlpha`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, `#RGBA` and `#RRGGBBAA` are accepted.

## Examples

```ts
isHexColor("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when a flag is present and is not a boolean.
