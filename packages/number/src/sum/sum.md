# `sum`

Sums finite numbers with `sumPrecise`. An empty list is `0`.

## Import

```ts
import { sum } from "@sgx4u/number";
```

## Signature

```ts
function sum(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
sum([]);
// 0
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sumPrecise`](../sum-precise/sum-precise.md) Returns the correctly rounded sum of the exact double values.
- [`product`](../product/product.md) Multiplies finite numbers.
- [`mean`](../mean/mean.md) Returns the arithmetic mean.
