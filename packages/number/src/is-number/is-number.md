# `isNumber`

Reports whether `value` is a number. `NaN`, `Infinity`, and `-Infinity` are numbers. Use `isFiniteNumber` when the value must be usable in arithmetic.

## Import

```ts
import { isNumber } from "@sgx4u/number";
```

## Signature

```ts
function isNumber(value: unknown): value is number;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isNumber(0);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`isFiniteNumber`](../is-finite-number/is-finite-number.md) Reports whether `value` is a finite number.
- [`isNaNNumber`](../is-nan-number/is-nan-number.md) Reports whether `value` is the number `NaN`.
- [`parseNumber`](../parse-number/parse-number.md) Parses a finite number or a plain decimal string.
