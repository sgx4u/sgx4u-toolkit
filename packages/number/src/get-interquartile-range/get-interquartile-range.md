# `getInterquartileRange`

Returns the distance between the upper and lower quartiles.

## Import

```ts
import { getInterquartileRange } from "@sgx4u/number";
```

## Signature

```ts
function getInterquartileRange(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[],`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getInterquartileRange([]);
// undefined
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getQuartiles`](../get-quartiles/get-quartiles.md) Returns the 25%, 50%, and 75% points using the linear quantile method.
