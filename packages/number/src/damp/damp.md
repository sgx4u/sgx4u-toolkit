# `damp`

Frame-rate independent exponential smoothing. `smoothing` is the time constant in the same unit as `deltaTime`. After one time constant, about 37% of the gap remains. A smoothing of `0` snaps to `target`.

## Import

```ts
import { damp } from "@sgx4u/number";
```

## Signature

```ts
function damp(dampArguments: DampArgumentsType): number | undefined;
```

## Parameters

### `current`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to move from.

### `target`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to move toward.

### `smoothing`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Time constant in the same unit as `deltaTime`. `0` snaps to `target`.

### `deltaTime`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Elapsed time since the previous sample, in the same unit as `smoothing`.

## Examples

```ts
damp({ current: 0, target: 10, smoothing: 0, deltaTime: 1 });
// 10
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`interpolateLinear`](../interpolate-linear/interpolate-linear.md) Returns `start + (end - start) * amount`.
