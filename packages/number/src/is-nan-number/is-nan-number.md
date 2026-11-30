# `isNaNNumber`

Reports whether `value` is the number `NaN`. The name avoids the global `isNaN`, which coerces its argument. `"NaN"` and `undefined` return `false`.

## Import

```ts
import { isNaNNumber } from "@sgx4u/number";
```

## Signature

```ts
function isNaNNumber(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isNaNNumber(Number.NaN);
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isNumber`](../is-number/is-number.md) Reports whether `value` is a number.
- [`isFiniteNumber`](../is-finite-number/is-finite-number.md) Reports whether `value` is a finite number.
