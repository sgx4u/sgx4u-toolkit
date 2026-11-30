# `isSafeNumberBigInt`

Reports whether a bigint is inside the safe integer range.

## Import

```ts
import { isSafeNumberBigInt } from "@sgx4u/number";
```

## Signature

```ts
function isSafeNumberBigInt(value: bigint): boolean;
```

## Parameters

### `value`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isSafeNumberBigInt(1n);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`bigIntToNumber`](../big-int-to-number/big-int-to-number.md) Converts a bigint to a number when it is inside the safe integer range.
