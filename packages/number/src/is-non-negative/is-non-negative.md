# `isNonNegative`

Reports whether `value` is a number greater than or equal to zero. This includes `0` and `-0`.

## Import

```ts
import { isNonNegative } from "@sgx4u/number";
```

## Signature

```ts
function isNonNegative(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isNonNegative(0);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`isNonPositive`](../is-non-positive/is-non-positive.md) Reports whether `value` is a number less than or equal to zero.
- [`isPositive`](../is-positive/is-positive.md) Reports whether `value` is a number greater than zero.
