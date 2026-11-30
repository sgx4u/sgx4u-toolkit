# `subtractPrecise`

Subtracts two decimal values. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.

## Import

```ts
import { subtractPrecise } from "@sgx4u/number";
```

## Signature

```ts
function subtractPrecise(
    subtractPreciseArguments: SubtractPreciseArgumentsType,
): number | undefined;
```

## Parameters

### `first`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to subtract from.

### `second`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to subtract.

## Examples

```ts
subtractPrecise({ first: 0.3, second: 0.1 });
// 0.2
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sumPrecise`](../sum-precise/sum-precise.md) Returns the correctly rounded sum of the exact double values.
- [`dividePrecise`](../divide-precise/divide-precise.md) Divides two decimal values.
