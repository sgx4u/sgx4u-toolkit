# `parseNumber`

Parses a finite number or a plain decimal string. Grouping separators, currency, and the words `NaN` and `Infinity` return `undefined`. See `parseLocaleNumber` for grouped text.

## Import

```ts
import { parseNumber } from "@sgx4u/number";
```

## Signature

```ts
function parseNumber(value: unknown): number | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
parseNumber(1.5);
// 1.5
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`parseLocaleNumber`](../parse-locale-number/parse-locale-number.md) Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.
- [`parseInteger`](../parse-integer/parse-integer.md) Parses a finite integer with `parseNumber`.
- [`parseFiniteNumber`](../parse-finite-number/parse-finite-number.md) Parses a finite number from a number or a plain decimal string.
