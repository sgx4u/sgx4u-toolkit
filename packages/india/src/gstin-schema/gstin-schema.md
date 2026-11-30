# `GSTINSchema`

Standard Schema v1 validator for a GSTIN.

## Import

```ts
import { GSTINSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const GSTINSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same regular shape as `isGSTIN`.

## Examples

```ts
GSTINSchema["~standard"].validate("27abcpd1234f1zc");
// { value: "27ABCPD1234F1ZC" }

GSTINSchema["~standard"].validate("99ABCPD1234F1ZC");
// { issues: [{ message: "Expected a valid GSTIN." }] }
```

## Edge cases

`validate` is synchronous and returns the uppercase 15-character GSTIN. It does not throw. The result agrees with `isGSTIN`.

## Related

- [`parseGSTIN`](../parse-gstin/parse-gstin.md) also returns the state, PAN, entity number, and check character.
