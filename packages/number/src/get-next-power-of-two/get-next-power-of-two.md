# `getNextPowerOfTwo`

Returns the smallest power of two that is greater than or equal to a positive finite `value`.

## Import

```ts
import { getNextPowerOfTwo } from "@sgx4u/number";
```

## Signature

```ts
function getNextPowerOfTwo(value: number): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
getNextPowerOfTwo(5);
// 8
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`isPowerOfTwo`](../is-power-of-two/is-power-of-two.md) Reports whether `value` is an integer power of two and at least 1.
