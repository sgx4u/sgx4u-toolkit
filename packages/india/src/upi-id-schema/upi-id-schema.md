# `UpiIdSchema`

Standard Schema v1 validator for a UPI ID.

## Import

```ts
import { UpiIdSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const UpiIdSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same lenient shape as `isUpiId`.

## Examples

```ts
UpiIdSchema["~standard"].validate(" sample.user@oksbi ");
// { value: "sample.user@oksbi" }

UpiIdSchema["~standard"].validate("user@gmail.com");
// { issues: [{ message: "Expected a valid UPI ID." }] }
```

## Edge cases

`validate` is synchronous. The returned string is trimmed and keeps the caller's letter case. It does not throw. The result agrees with `isUpiId`. The check does not claim to match an NPCI specification.

## Related

- [`isUpiId`](../is-upi-id/is-upi-id.md) documents the shape.
