# `PanSchema`

Standard Schema v1 validator for a PAN.

## Import

```ts
import { PanSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const PanSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same shape as `isPan`.

## Examples

```ts
PanSchema["~standard"].validate("abcpd1234f");
// { value: "ABCPD1234F" }

PanSchema["~standard"].validate("ABCDD1234F");
// { issues: [{ message: "Expected a valid PAN." }] }
```

## Edge cases

`validate` is synchronous and returns the uppercase PAN. It does not throw. The result agrees with `isPan`.

## Related

- [`parsePan`](../parse-pan/parse-pan.md) also returns the holder type, which this schema does not.
