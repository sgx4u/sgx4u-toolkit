# `isHash`

Reports whether `value` is a hexadecimal digest of `algorithm`.

## Import

```ts
import { isHash } from "@sgx4u/string";
```

## Signature

```ts
function isHash(options: IsHashOptionsType): boolean;
function isHash(value: string): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `algorithm`

- **Type:** `HashAlgorithmType | string`
- **Required:** yes
- **Default:**
- **Meaning:** Which digest length to expect.

## Examples

```ts
isHash("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when `algorithm` is present and is not a string. Throws `RangeError` when `algorithm` is missing or is not a known name.
