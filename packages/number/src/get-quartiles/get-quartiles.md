# `getQuartiles`

Returns the 25%, 50%, and 75% points using the linear quantile method.

## Import

```ts
import { getQuartiles } from "@sgx4u/number";
```

## Signature

```ts
function getQuartiles(values: readonly number[]): QuartilesType | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[],`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getQuartiles([]);
// undefined
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getPercentile`](../get-percentile/get-percentile.md) Returns a percentile from 0 to 100.
- [`getInterquartileRange`](../get-interquartile-range/get-interquartile-range.md) Returns the distance between the upper and lower quartiles.
