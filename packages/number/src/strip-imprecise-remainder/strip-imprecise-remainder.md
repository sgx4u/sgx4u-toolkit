# `stripImpreciseRemainder`

Replaces a floating-point artifact such as `0.30000000000000004` with the nearby short decimal. Values that are already the intended representation stay unchanged.

## Import

```ts
import { stripImpreciseRemainder } from "@sgx4u/number";
```

## Signature

```ts
function stripImpreciseRemainder(value: number): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
stripImpreciseRemainder(0.1 + 0.2);
// 0.3
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`addPrecise`](../add-precise/add-precise.md) Adds two decimal values so that `0.1 + 0.2` is `0.3`.
- [`roundNumber`](../round-number/round-number.md) Rounds `value` to `precision` decimal places.
