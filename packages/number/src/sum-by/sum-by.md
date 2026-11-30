# `sumBy`

Sums the finite numbers returned by `iteratee`.

## Import

```ts
import { sumBy } from "@sgx4u/number";
```

## Signature

```ts
function sumBy<Item>(
    sumByArguments: SumByArgumentsType<Item>,
): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly Item[]`
- **Required:** yes
- **Default:**
- **Meaning:** The items to read.

### `iteratee`

- **Type:** `(item: Item, index: number) => number`
- **Required:** yes
- **Default:**
- **Meaning:** Reads a number from each item. `index` is the position in `values`.

## Examples

```ts
sumBy({ values: [{ n: 1 }, { n: 2 }], iteratee: (item) => item.n });
// 3
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sum`](../sum/sum.md) Sums finite numbers with `sumPrecise`.
- [`meanBy`](../mean-by/mean-by.md) Returns the mean of the numbers returned by `iteratee`.
