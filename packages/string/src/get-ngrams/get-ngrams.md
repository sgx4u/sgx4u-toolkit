# `getNgrams`

Returns overlapping groups of units from `value`.

## Import

```ts
import { getNgrams } from "@sgx4u/string";
```

## Signature

```ts
function getNgrams(value: string): string[];
function getNgrams(options: GetNgramsOptionsType): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to slice into overlapping groups.

### `size`

- **Type:** `number`
- **Required:** no
- **Default:** 2
- **Meaning:** How many units each group contains. The size must be an integer of at least 1. A size longer than the text returns an empty array.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit each group is built from.

## Examples

```ts
getNgrams("abcd");
// ["ab","bc","cd"]
```

## Edge cases

A size larger than the string returns an empty array. A `size` or `unit` of the wrong type throws `TypeError`. A `size` below 1 or not an integer, or an unknown `unit`, throws `RangeError`.
