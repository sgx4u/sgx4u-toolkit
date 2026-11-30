# `atString`

Returns one unit at `index`.

## Import

```ts
import { atString } from "@sgx4u/string";
```

## Signature

```ts
function atString(options: AtStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to index. A non-string returns `undefined`.

### `index`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The index. Negative values count from the end.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
atString({ value: "hi", index: 0 });
// "h"
```

## Edge cases

A non-string returns `undefined`, not an empty string. An option with the wrong type throws `TypeError`. A non-integer `index` or an unknown `unit` throws `RangeError`.
