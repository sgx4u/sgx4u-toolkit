# `interpolateAlongValues`

Walks a piecewise-linear path through `values` as `amount` goes from 0 to 1. Amounts outside that interval extrapolate from the first or last segment.

## Import

```ts
import { interpolateAlongValues } from "@sgx4u/number";
```

## Signature

```ts
function interpolateAlongValues(
    interpolateAlongValuesArguments: InterpolateAlongValuesArgumentsType,
): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The points of the path, in order. At least two finite numbers.

### `amount`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Position along the path. `0` is the first point and `1` is the last.

## Examples

```ts
interpolateAlongValues({ values: [0, 10, 30], amount: 0 });
// 0
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`interpolateLinear`](../interpolate-linear/interpolate-linear.md) Returns `start + (end - start) * amount`.
