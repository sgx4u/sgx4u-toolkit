# `indianMobileNumberSchema`

Standard Schema v1 validator for an Indian mobile number.

## Import

```ts
import { indianMobileNumberSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const indianMobileNumberSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same shapes as `normalizeIndianMobileNumber`.

## Examples

```ts
indianMobileNumberSchema["~standard"].validate("09876543210");
// { value: "+919876543210" }

indianMobileNumberSchema["~standard"].validate("5876543210");
// { issues: [{ message: "Expected a valid Indian mobile number." }] }
```

## Edge cases

`validate` is synchronous and returns the same `+91` string as `normalizeIndianMobileNumber`. It does not throw. The result agrees with `isIndianMobileNumber`.

## Related

- [`normalizeIndianMobileNumber`](../normalize-indian-mobile-number/normalize-indian-mobile-number.md) is the normalization this schema returns.
