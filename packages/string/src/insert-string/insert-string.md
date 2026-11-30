# `insertString`

Inserts `insertion` at `index` in the chosen unit.

## Import

```ts
import { insertString } from "@sgx4u/string";
```

## Signature

```ts
function insertString(options: InsertStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to edit. A non-string returns `undefined`.

### `index`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Unit index. The length appends. Out of range is clamped. Negative indexes count from the end.

### `insertion`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to insert.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
insertString({ value: "ac", index: 1, insertion: "b" });
// "abc"
```

## Edge cases

An index equal to the length appends. An option with the wrong type throws `TypeError`. A non-integer `index` or an unknown `unit` throws `RangeError`.
