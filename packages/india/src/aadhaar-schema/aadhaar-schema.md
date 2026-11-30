# `aadhaarSchema`

Standard Schema v1 validator for an Aadhaar number.

## Import

```ts
import { aadhaarSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const aadhaarSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same shapes as `isAadhaar`.

## Examples

```ts
aadhaarSchema["~standard"].validate("2341 2341 2346");
// { value: "234123412346" }

aadhaarSchema["~standard"].validate("234123412347");
// { issues: [{ message: "Expected a valid Aadhaar number." }] }
```

## Edge cases

`validate` is synchronous. Success returns the 12 digits with separators removed. Failure returns one issue and no value. A non-string fails. `validate` does not throw. The result agrees with `isAadhaar`: a success object is returned exactly when `isAadhaar` returns `true`.

## Related

- [`isAadhaar`](../is-aadhaar/is-aadhaar.md) is the check this schema uses.
