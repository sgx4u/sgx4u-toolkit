# `isNonPositive`

Reports whether `value` is a number less than or equal to zero. This includes `0` and `-0`.

## Import

```ts
import { isNonPositive } from "@sgx4u/number";
```

## Signature

```ts
function isNonPositive(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isNonPositive(0);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`isNonNegative`](../is-non-negative/is-non-negative.md) Reports whether `value` is a number greater than or equal to zero.
- [`isNegative`](../is-negative/is-negative.md) Reports whether `value` is a number less than zero.
