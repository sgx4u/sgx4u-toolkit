# `remapRange`

Maps `value` linearly from `[fromStart, fromEnd]` onto `[toStart, toEnd]`. `amount` is not involved; the source position is the ratio. Set `clamp` to clamp the input to the source range first.

## Import

```ts
import { remapRange } from "@sgx4u/number";
```

## Signature

```ts
function remapRange(
    remapRangeArguments: RemapRangeArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to map from the source range onto the target range.

### `fromStart`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Start of the source range.

### `fromEnd`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** End of the source range.

### `toStart`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Start of the target range.

### `toEnd`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** End of the target range.

### `clamp`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether to clamp `value` to the source range before mapping.

## Examples

```ts
remapRange({ value: 5, fromStart: 0, fromEnd: 10, toStart: 0, toEnd: 100 });
// 50
```

## Edge cases

Input the function cannot use returns `undefined`. A range wider than the largest double still maps correctly. A result outside the double range returns `undefined`.

## Related

- [`normalize`](../normalize/normalize.md) Maps `value` from `[start, end]` onto `[0, 1]`.
- [`interpolateLinear`](../interpolate-linear/interpolate-linear.md) Returns `start + (end - start) * amount`.
