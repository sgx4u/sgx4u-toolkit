# `IfscSchema`

Standard Schema v1 validator for an IFSC.

## Import

```ts
import { IfscSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const IfscSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same shape as `isIfsc`.

## Examples

```ts
IfscSchema["~standard"].validate("abcd0123456");
// { value: "ABCD0123456" }

IfscSchema["~standard"].validate("ABCDO123456");
// { issues: [{ message: "Expected a valid IFSC." }] }
```

## Edge cases

`validate` is synchronous and returns the uppercase IFSC. It does not throw. The result agrees with `isIfsc`.

## Related

- [`parseIfsc`](../parse-ifsc/parse-ifsc.md) also returns the bank code and the branch code.
