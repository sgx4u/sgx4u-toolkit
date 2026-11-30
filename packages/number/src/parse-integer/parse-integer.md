# `parseInteger`

Parses a finite integer with `parseNumber`. Fractions and other invalid input return `undefined`.

## Import

```ts
import { parseInteger } from "@sgx4u/number";
```

## Signature

```ts
function parseInteger(value: unknown): number | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
parseInteger("42");
// 42
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`parseNumber`](../parse-number/parse-number.md) Parses a finite number or a plain decimal string.
- [`isInteger`](../is-integer/is-integer.md) Reports whether `value` is an integer number.
