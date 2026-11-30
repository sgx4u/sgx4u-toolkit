# `PANSchema`

Standard Schema v1 validator for a PAN.

## Import

```ts
import { PANSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const PANSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same shape as `isPAN`.

## Examples

```ts
PANSchema["~standard"].validate("abcpd1234f");
// { value: "ABCPD1234F" }

PANSchema["~standard"].validate("ABCDD1234F");
// { issues: [{ message: "Expected a valid PAN." }] }
```

## Edge cases

`validate` is synchronous and returns the uppercase PAN. It does not throw. The result agrees with `isPAN`.

## Related

- [`parsePAN`](../parse-pan/parse-pan.md) also returns the holder type, which this schema does not.
