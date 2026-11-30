# `parseFiniteNumber`

Parses a finite number from a number or a plain decimal string. This is the same acceptance rule as `parseNumber`.

## Import

```ts
import { parseFiniteNumber } from "@sgx4u/number";
```

## Signature

```ts
function parseFiniteNumber(value: unknown): number | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
parseFiniteNumber(8);
// 8
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`parseNumber`](../parse-number/parse-number.md) Parses a finite number or a plain decimal string.
- [`isFiniteNumber`](../is-finite-number/is-finite-number.md) Reports whether `value` is a finite number.
