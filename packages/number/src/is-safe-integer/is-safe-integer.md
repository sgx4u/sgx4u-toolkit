# `isSafeInteger`

Reports whether `value` is a safe integer. Safe integers are exactly representable from `Number.MIN_SAFE_INTEGER` through `Number.MAX_SAFE_INTEGER`.

## Import

```ts
import { isSafeInteger } from "@sgx4u/number";
```

## Signature

```ts
function isSafeInteger(value: unknown): value is number;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isSafeInteger(0);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`isInteger`](../is-integer/is-integer.md) Reports whether `value` is an integer number.
- [`isSafeNumberBigInt`](../is-safe-number-big-int/is-safe-number-big-int.md) Reports whether a bigint is inside the safe integer range.
