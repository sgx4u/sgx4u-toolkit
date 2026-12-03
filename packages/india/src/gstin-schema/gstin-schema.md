# `GstinSchema`

Standard Schema v1 validator for a GSTIN.

## Import

```ts
import { GstinSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const GstinSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same regular shape as `isGstin`.

## Examples

```ts
GstinSchema["~standard"].validate("27abcpd1234f1zc");
// { value: "27ABCPD1234F1ZC" }

GstinSchema["~standard"].validate("99ABCPD1234F1ZC");
// { issues: [{ message: "Expected a valid GSTIN." }] }
```

## Edge cases

`validate` is synchronous and returns the uppercase 15-character GSTIN. It does not throw. The result agrees with `isGstin`.

## Related

- [`parseGstin`](../parse-gstin/parse-gstin.md) also returns the state, PAN, entity number, and check character.
