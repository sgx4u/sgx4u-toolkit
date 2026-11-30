# `sliceString`

Returns a slice of `value` in the chosen unit.

## Import

```ts
import { sliceString } from "@sgx4u/string";
```

## Signature

```ts
function sliceString(options: SliceStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to slice. A non-string returns `undefined`.

### `start`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Start index in `unit`. Negative indexes count from the end.

### `end`

- **Type:** `number`
- **Required:** no
- **Default:** the length
- **Meaning:** Exclusive end. Omit to keep the tail.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
sliceString({ value: "hello", start: 1, end: 4 });
// "ell"
```

## Edge cases

Out-of-range indexes are clamped. A non-string returns `undefined`. An option with the wrong type throws `TypeError`. A non-integer index or an unknown `unit` throws `RangeError`.
