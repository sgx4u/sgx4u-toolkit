# `isIndianMobileNumber`

Reports whether `value` is an Indian mobile number.

## Import

```ts
import { isIndianMobileNumber } from "@sgx4u/india";
```

## Signature

```ts
function isIndianMobileNumber(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate mobile number. Ten digits starting with 6, 7, 8, or 9, with an optional prefix.

## Examples

```ts
isIndianMobileNumber("98765 43210");
// true

isIndianMobileNumber("5876543210");
// false
```

## Edge cases

`isIndianMobileNumber(value)` is `normalizeIndianMobileNumber(value) !== undefined`. A non-string returns `false`. `isIndianMobileNumber` does not throw.

## Related

- [`normalizeIndianMobileNumber`](../normalize-indian-mobile-number/normalize-indian-mobile-number.md) returns the `+91` form and describes the accepted prefixes.
