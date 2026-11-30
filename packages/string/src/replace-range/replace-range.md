# `replaceRange`

Replaces the units from `start` to `end` with `replacement`.

## Import

```ts
import { replaceRange } from "@sgx4u/string";
```

## Signature

```ts
function replaceRange(options: ReplaceRangeOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to edit. A non-string returns `undefined`.

### `start`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Start index in `unit`. Negative indexes count from the end.

### `end`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Exclusive end index. `start` after `end` throws `RangeError`.

### `replacement`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text that replaces the range.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
replaceRange({ value: "abcd", start: 1, end: 3, replacement: "X" });
// "aXd"
```

## Edge cases

Negative indexes count from the end. An option with the wrong type throws `TypeError`. When `start` is after `end`, an index is not an integer, or `unit` is unknown, the call throws `RangeError`.
