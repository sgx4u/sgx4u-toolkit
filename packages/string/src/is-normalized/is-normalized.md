# `isNormalized`

Reports whether `value` is already in the requested normalization form.

## Import

```ts
import { isNormalized } from "@sgx4u/string";
```

## Signature

```ts
function isNormalized(value: string): boolean;
function isNormalized(options: IsNormalizedOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to test. A non-string returns `false`.

### `form`

- **Type:** `UnicodeFormType`
- **Required:** no
- **Default:** `"NFC"`
- **Meaning:** Normalization form to compare against.

## Examples

```ts
isNormalized("é"); // true
isNormalized("e\u0301"); // false
isNormalized({ value: "e\u0301", form: "NFD" }); // true
```

## Edge cases

An empty string returns `true`. A non-string returns `false`. An unknown `form` throws `RangeError`. A `form` that is not a string throws `TypeError`. The input is not changed.

