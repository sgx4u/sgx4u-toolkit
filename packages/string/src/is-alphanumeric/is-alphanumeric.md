# `isAlphanumeric`

Reports whether every grapheme is a letter or a decimal digit.

## Import

```ts
import { isAlphanumeric } from "@sgx4u/string";
```

## Signature

```ts
function isAlphanumeric(value: unknown): boolean;
function isAlphanumeric(options: IsAlphanumericOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `string`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** `"ascii"` or a BCP 47 tag. See `isAlpha`.

## Examples

```ts
isAlphanumeric("abc123");
// true
```

## Edge cases

An empty string returns `false`. The locale rule matches `isAlpha`. A non-string `locale` throws `TypeError`. An empty `locale` throws `RangeError`.
