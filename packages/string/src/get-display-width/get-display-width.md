# `getDisplayWidth`

Returns the monospaced columns `value` occupies.

## Import

```ts
import { getDisplayWidth } from "@sgx4u/string";
```

## Signature

```ts
function getDisplayWidth(
    options: GetDisplayWidthOptionsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `countAnsiEscapeCodes`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, each code unit of an ANSI escape counts as width 1.

## Examples

```ts
getDisplayWidth({ value: "あ" });
// 2
```

## Edge cases

A tab is 0 columns. A halfwidth katakana character is 1. Throws `TypeError` when `countAnsiEscapeCodes` is not a boolean.
