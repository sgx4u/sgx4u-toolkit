# `interpolateAngle`

Interpolates the shortest path around a circle. `unit` is `radians` by default, or `degrees`.

## Import

```ts
import { interpolateAngle } from "@sgx4u/number";
```

## Signature

```ts
function interpolateAngle(
    interpolateAngleArguments: InterpolateAngleArgumentsType,
): number | undefined;
```

## Parameters

### `start`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Start of the interval.

### `end`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** End of the interval.

### `amount`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** How far to travel from `start` toward `end`. `0` is `start` and `1` is `end`.

### `unit`

- **Type:** `"radians" | "degrees"`
- **Required:** no
- **Default:** `"radians"`
- **Meaning:** `"radians"` or `"degrees"`.

## Examples

```ts
interpolateAngle({ start: 350, end: 10, amount: 0.5, unit: "degrees" });
// 360
```

## Edge cases

A call throws a `RangeError` when `unit` is unknown. Input the function cannot use returns `undefined`.

## Related

- [`interpolateLinear`](../interpolate-linear/interpolate-linear.md) Returns `start + (end - start) * amount`.
- [`wrapNumber`](../wrap-number/wrap-number.md) Maps `value` into the half-open interval `[lower, upper)`.
