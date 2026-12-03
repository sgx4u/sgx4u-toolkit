# `median`

Returns the median of a copy of `values`. The input is not mutated. An empty list or a non-finite value returns `undefined`.

## Import

```ts
import { median } from "@sgx4u/number";
```

## Signature

```ts
function median(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
median(values);
// 2
```

## Edge cases

The function does not throw for the inputs described above. The midpoint of two large values of one sign does not overflow.

## Related

- [`mean`](../mean/mean.md) Returns the arithmetic mean.
- [`getQuartiles`](../get-quartiles/get-quartiles.md) Returns the 25%, 50%, and 75% points using the linear quantile method.
