# `getQuantile`

Returns a quantile for a probability from 0 to 1. The default method is `linear`.

## Import

```ts
import { getQuantile } from "@sgx4u/number";
```

## Signature

```ts
function getQuantile(
    getQuantileArguments: GetQuantileArgumentsType,
): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The sample. A non-finite value returns `undefined`.

### `probability`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Probability from 0 to 1.

### `method`

- **Type:** `QuantileMethodType`
- **Required:** no
- **Default:** `"linear"`
- **Meaning:** How the quantile is chosen from the ordered sample.

## Examples

```ts
getQuantile({ values: [1, 2, 3, 4], probability: 0.5 });
// 2.5
```

## Edge cases

A call throws a `RangeError` when `probability` is outside 0 to 1 or `method` is unknown. Input the function cannot use returns `undefined`.

## Related

- [`getPercentile`](../get-percentile/get-percentile.md) Returns a percentile from 0 to 100.
