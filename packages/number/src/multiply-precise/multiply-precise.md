# `multiplyPrecise`

Multiplies two decimal values. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.

## Import

```ts
import { multiplyPrecise } from "@sgx4u/number";
```

## Signature

```ts
function multiplyPrecise(
    multiplyPreciseArguments: MultiplyPreciseArgumentsType,
): number | undefined;
```

## Parameters

### `first`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The first decimal value.

### `second`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The second decimal value.

## Examples

```ts
multiplyPrecise({ first: 0.1, second: 0.2 });
// 0.02
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sumPrecise`](../sum-precise/sum-precise.md) Returns the correctly rounded sum of the exact double values.
- [`dividePrecise`](../divide-precise/divide-precise.md) Divides two decimal values.
