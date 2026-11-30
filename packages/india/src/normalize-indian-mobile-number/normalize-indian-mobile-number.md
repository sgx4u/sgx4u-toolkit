# `normalizeIndianMobileNumber`

Returns an Indian mobile number in the form `+91` and ten digits.

## Import

```ts
import { normalizeIndianMobileNumber } from "@sgx4u/india";
```

## Signature

```ts
function normalizeIndianMobileNumber(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate mobile number. Ten subscriber digits starting with 6 to 9.

## Examples

```ts
normalizeIndianMobileNumber("098765-43210");
// "+919876543210"

normalizeIndianMobileNumber("+919876543210");
// "+919876543210"

normalizeIndianMobileNumber("5876543210");
// undefined
```

## Edge cases

The subscriber number is ten digits starting with 6, 7, 8, or 9. An optional prefix is `+91`, `91`, or `0`. `+` is accepted only as the prefix `+91`, so `+9876543210` returns `undefined`. A single space or hyphen may separate digit groups, including after the prefix. A doubled separator, a trailing separator, or any other character returns `undefined`. Calling the function on its own output returns the same string. A non-string returns `undefined`. `normalizeIndianMobileNumber` does not throw.

## Related

- [`isIndianMobileNumber`](../is-indian-mobile-number/is-indian-mobile-number.md) reports whether this function would return a string.
- [`indianMobileNumberSchema`](../indian-mobile-number-schema/indian-mobile-number-schema.md) returns the same `+91` string.
