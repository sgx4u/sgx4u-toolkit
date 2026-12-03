# `interpolateLinear`

Returns `start + (end - start) * amount`. `amount` is not clamped, so the result can leave the segment.

## Import

```ts
import { interpolateLinear } from "@sgx4u/number";
```

## Signature

```ts
function interpolateLinear(
    interpolateLinearArguments: InterpolateLinearArgumentsType,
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

## Examples

```ts
interpolateLinear({ start: 0, end: 10, amount: 0 });
// 0
```

## Edge cases

Input the function cannot use returns `undefined`. `1` returns `end` exactly. A result outside the double range returns `undefined`.

## Related

- [`interpolateInverse`](../interpolate-inverse/interpolate-inverse.md) Returns the amount that maps `start` to `end` through `value`.
- [`interpolateSmoothstep`](../interpolate-smoothstep/interpolate-smoothstep.md) Interpolates with the Hermite smoothstep curve after clamping `amount` to `[0, 1]`.
