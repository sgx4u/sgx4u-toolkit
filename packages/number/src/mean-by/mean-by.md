# `meanBy`

Returns the mean of the numbers returned by `iteratee`.

## Import

```ts
import { meanBy } from "@sgx4u/number";
```

## Signature

```ts
function meanBy<Item>(
    meanByArguments: MeanByArgumentsType<Item>,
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
meanBy({ values: [1, 3], iteratee: (item) => item });
// 2
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`mean`](../mean/mean.md) Returns the arithmetic mean.
- [`sumBy`](../sum-by/sum-by.md) Sums the finite numbers returned by `iteratee`.
