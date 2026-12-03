# `PinCodeSchema`

Standard Schema v1 validator for an Indian PIN code.

## Import

```ts
import { PinCodeSchema } from "@sgx4u/india/schema";
```

## Signature

```ts
const PinCodeSchema: StandardSchemaV1<unknown, string>;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value passed to `"~standard".validate`. The same shapes as `isPinCode`.

## Examples

```ts
PinCodeSchema["~standard"].validate("700 001");
// { value: "700001" }

PinCodeSchema["~standard"].validate("070001");
// { issues: [{ message: "Expected a valid PIN code." }] }
```

## Edge cases

`validate` is synchronous and returns the six digits with the optional space removed. It does not throw. The result agrees with `isPinCode`. The digit check is `isPostalCode` for India.

## Related

- [`isPinCode`](../is-pin-code/is-pin-code.md) is the check this schema uses.
- [`getPinCodeRegion`](../get-pin-code-region/get-pin-code-region.md) names the region and circle.
