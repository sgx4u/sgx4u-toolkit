# `randomGaussian`

Returns a normal sample using the Box-Muller transform. Not cryptographically secure. A non-positive finite `standardDeviation` returns `undefined`.

## Import

```ts
import { randomGaussian } from "@sgx4u/number";
```

## Signature

```ts
function randomGaussian(
    randomGaussianArguments: RandomGaussianArgumentsType,
): number | undefined;
```

## Parameters

### `mean`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** Center of the normal distribution.

### `standardDeviation`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Spread of the normal distribution. A non-positive value returns `undefined`.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Source of a float in `[0, 1)`.

## Examples

```ts
randomGaussian({ mean: 10, standardDeviation: 0 });
// undefined
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`randomNumber`](../random-number/random-number.md) Returns a float in the range.
