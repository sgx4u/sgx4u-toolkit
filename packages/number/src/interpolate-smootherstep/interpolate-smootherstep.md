# `interpolateSmootherstep`

Interpolates with the Ken Perlin smootherstep curve after clamping `amount` to `[0, 1]`.

## Import

```ts
import { interpolateSmootherstep } from "@sgx4u/number";
```

## Signature

```ts
function interpolateSmootherstep(
    interpolateSmootherstepArguments: InterpolateSmootherstepArgumentsType,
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
interpolateSmootherstep({ start: 0, end: 10, amount: 0 });
// 0
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`interpolateSmoothstep`](../interpolate-smoothstep/interpolate-smoothstep.md) Interpolates with the Hermite smoothstep curve after clamping `amount` to `[0, 1]`.
