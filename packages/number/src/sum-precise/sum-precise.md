# `sumPrecise`

Returns the correctly rounded sum of the exact double values. An empty list is `0`, unlike `Math.sumPrecise`, which returns `-0`. When `Math.sumPrecise` exists it is used for a non-empty list.

## Import

```ts
import { sumPrecise } from "@sgx4u/number";
```

## Signature

```ts
function sumPrecise(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
sumPrecise([]);
// 0
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`sum`](../sum/sum.md) Sums finite numbers with `sumPrecise`.
- [`addPrecise`](../add-precise/add-precise.md) Adds two decimal values so that `0.1 + 0.2` is `0.3`.
