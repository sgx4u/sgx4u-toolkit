# `reverseString`

Reverses `value` in the chosen unit.

## Import

```ts
import { reverseString } from "@sgx4u/string";
```

## Signature

```ts
function reverseString(value: string): string | undefined;
function reverseString(options: ReverseStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to reverse. A bare string is also accepted.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
reverseString("ab");
// "ba"
```

## Edge cases

A non-string returns `undefined`. Throws `RangeError` when `unit` is unknown. Throws `TypeError` when `unit` is present and is not a string.
