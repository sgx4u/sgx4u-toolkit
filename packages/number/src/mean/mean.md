# `mean`

Returns the arithmetic mean. An empty list returns `undefined`.

## Import

```ts
import { mean } from "@sgx4u/number";
```

## Signature

```ts
function mean(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
mean([1, 2, 3]);
// 2
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`median`](../median/median.md) Returns the median of a copy of `values`.
- [`sum`](../sum/sum.md) Sums finite numbers with `sumPrecise`.
