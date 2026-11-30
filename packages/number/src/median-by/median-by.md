# `medianBy`

Returns the median of the numbers returned by `iteratee`.

## Import

```ts
import { medianBy } from "@sgx4u/number";
```

## Signature

```ts
function medianBy<Item>(
    medianByArguments: MedianByArgumentsType<Item>,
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
medianBy({ values: [3, 1, 2], iteratee: (item) => item });
// 2
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`median`](../median/median.md) Returns the median of a copy of `values`.
- [`meanBy`](../mean-by/mean-by.md) Returns the mean of the numbers returned by `iteratee`.
