# `isPowerOfTwo`

Reports whether `value` is an integer power of two and at least 1.

## Import

```ts
import { isPowerOfTwo } from "@sgx4u/number";
```

## Signature

```ts
function isPowerOfTwo(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isPowerOfTwo(1);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`getNextPowerOfTwo`](../get-next-power-of-two/get-next-power-of-two.md) Returns the smallest power of two that is greater than or equal to a positive finite `value`.
