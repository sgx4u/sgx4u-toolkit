# `isAadhaar`

Reports whether `value` is a 12-digit Aadhaar number with a valid Verhoeff check digit.

## Import

```ts
import { isAadhaar } from "@sgx4u/india";
```

## Signature

```ts
function isAadhaar(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The candidate number. Twelve digits, or four groups of four separated by single spaces or single hyphens. The first digit is 2 to 9.

## Examples

```ts
isAadhaar("2341 2341 2346");
// true

isAadhaar("234123412347");
// false
```

## Edge cases

Surrounding whitespace is removed. Mixed spaces and hyphens, a doubled separator, and a masked value such as `XXXX XXXX 2346` return `false`. A number whose Verhoeff check digit is wrong returns `false`, including one that is otherwise 12 digits. A first digit of `0` or `1` returns `false` even when the check digit is correct. A non-string returns `false`. `isAadhaar` does not throw.

## Related

- [`maskAadhaar`](../mask-aadhaar/mask-aadhaar.md) masks a number this function accepts.
- [`aadhaarSchema`](../aadhaar-schema/aadhaar-schema.md) checks the same rule and returns the 12 digits.
