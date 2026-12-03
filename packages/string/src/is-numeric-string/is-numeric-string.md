# `isNumericString`

Reports whether `value` is an ASCII number.

## Import

```ts
import { isNumericString } from "@sgx4u/string";
```

## Signature

```ts
function isNumericString(value: unknown): boolean;
function isNumericString(options: IsNumericStringOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `allowSign`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Accept a leading `+` or `-`.

### `allowDecimal`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Accept one decimal point with digits on both sides.

## Examples

```ts
isNumericString("42");
// true
```

## Edge cases

A sign or decimal is rejected unless the matching flag is true. Throws `TypeError` when a flag is present and is not a boolean.
