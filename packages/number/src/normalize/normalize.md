# `normalize`

Maps `value` from `[start, end]` onto `[0, 1]`. A zero-length source returns `0` only when `value` is exactly `start`.

## Import

```ts
import { normalize } from "@sgx4u/number";
```

## Signature

```ts
function normalize(
    normalizeArguments: NormalizeArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The number to map onto `[0, 1]`.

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

## Examples

```ts
normalize({ value: 5, start: 0, end: 10 });
// 0.5
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`remapRange`](../remap-range/remap-range.md) Maps `value` linearly from `[fromStart, fromEnd]` onto `[toStart, toEnd]`.
