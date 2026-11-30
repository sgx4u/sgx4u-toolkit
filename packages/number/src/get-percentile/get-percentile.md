# `getPercentile`

Returns a percentile from 0 to 100. The default method is `linear`, Hyndman-Fan type 7. `inclusive` uses the same positions. `exclusive` is type 6.

## Import

```ts
import { getPercentile } from "@sgx4u/number";
```

## Signature

```ts
function getPercentile(
    getPercentileArguments: GetPercentileArgumentsType,
): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The sample. A non-finite value returns `undefined`.

### `percentile`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Percentile from 0 to 100.

### `method`

- **Type:** `QuantileMethodType`
- **Required:** no
- **Default:** `"linear"`
- **Meaning:** How the quantile is chosen from the ordered sample.

## Examples

```ts
getPercentile({ values: [1, 2, 3, 4], percentile: 0 });
// 1
```

## Edge cases

A call throws a `RangeError` when `percentile` is outside 0 to 100 or `method` is unknown. Input the function cannot use returns `undefined`.

## Related

- [`getQuantile`](../get-quantile/get-quantile.md) Returns a quantile for a probability from 0 to 1.
- [`getQuartiles`](../get-quartiles/get-quartiles.md) Returns the 25%, 50%, and 75% points using the linear quantile method.
