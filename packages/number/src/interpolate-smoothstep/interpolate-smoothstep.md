# `interpolateSmoothstep`

Interpolates with the Hermite smoothstep curve after clamping `amount` to `[0, 1]`.

## Import

```ts
import { interpolateSmoothstep } from "@sgx4u/number";
```

## Signature

```ts
function interpolateSmoothstep(
    interpolateSmoothstepArguments: InterpolateSmoothstepArgumentsType,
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
interpolateSmoothstep({ start: 0, end: 10, amount: 0 });
// 0
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`interpolateSmootherstep`](../interpolate-smootherstep/interpolate-smootherstep.md) Interpolates with the Ken Perlin smootherstep curve after clamping `amount` to `[0, 1]`.
- [`interpolateLinear`](../interpolate-linear/interpolate-linear.md) Returns `start + (end - start) * amount`.
