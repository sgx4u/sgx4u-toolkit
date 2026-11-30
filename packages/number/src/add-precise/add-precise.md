# `addPrecise`

Adds two decimal values so that `0.1 + 0.2` is `0.3`. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.

## Import

```ts
import { addPrecise } from "@sgx4u/number";
```

## Signature

```ts
function addPrecise(
    addPreciseArguments: AddPreciseArgumentsType,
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
addPrecise({ first: 0.1, second: 0.2 });
// 0.3
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sumPrecise`](../sum-precise/sum-precise.md) Returns the correctly rounded sum of the exact double values.
- [`dividePrecise`](../divide-precise/divide-precise.md) Divides two decimal values.
