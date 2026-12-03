# `normalizeUnicode`

Returns `value` in the requested Unicode normalization form.

## Import

```ts
import { normalizeUnicode } from "@sgx4u/string";
```

## Signature

```ts
function normalizeUnicode(value: string): string | undefined;
function normalizeUnicode(
    options: NormalizeUnicodeOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `form`

- **Type:** `UnicodeFormType`
- **Required:** no
- **Default:** `"NFC"`
- **Meaning:** Normalization form.

## Examples

```ts
normalizeUnicode("e\u0301");
// "é"
```

## Edge cases

An unknown `form` throws `RangeError`. A non-string returns `undefined`. Throws `TypeError` when `form` is present and is not a string.
