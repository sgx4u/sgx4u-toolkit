# `interpolateInverse`

Returns the amount that maps `start` to `end` through `value`. When all three are equal the result is `0`.

## Import

```ts
import { interpolateInverse } from "@sgx4u/number";
```

## Signature

```ts
function interpolateInverse(
    interpolateInverseArguments: InterpolateInverseArgumentsType,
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

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number whose position between `start` and `end` is returned.

## Examples

```ts
interpolateInverse({ start: 0, end: 10, value: 5 });
// 0.5
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`interpolateLinear`](../interpolate-linear/interpolate-linear.md) Returns `start + (end - start) * amount`.
- [`normalize`](../normalize/normalize.md) Maps `value` from `[start, end]` onto `[0, 1]`.
