# `wrapNumber`

Maps `value` into the half-open interval `[lower, upper)`. Useful for angles and cyclic indexes.

## Import

```ts
import { wrapNumber } from "@sgx4u/number";
```

## Signature

```ts
function wrapNumber(
    wrapNumberArguments: WrapNumberArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to map into the half-open interval.

### `lower`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Start of the half-open interval. Included.

### `upper`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** End of the half-open interval. Excluded.

## Examples

```ts
wrapNumber({ value: 370, lower: 0, upper: 360 });
// 10
```

## Edge cases

A call throws a `RangeError` when `lower` is greater than or equal to `upper`. A non-finite width returns `undefined`. That includes an infinite bound and a finite pair whose difference overflows.

## Related

- [`clamp`](../clamp/clamp.md) Clamps `value` to the inclusive interval `[lower, upper]`.
- [`interpolateAngle`](../interpolate-angle/interpolate-angle.md) Interpolates the shortest path around a circle.
