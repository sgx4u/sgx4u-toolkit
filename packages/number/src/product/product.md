# `product`

Multiplies finite numbers. An empty list is `1`.

## Import

```ts
import { product } from "@sgx4u/number";
```

## Signature

```ts
function product(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
product([]);
// 1
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sum`](../sum/sum.md) Sums finite numbers with `sumPrecise`.
