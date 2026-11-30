# `isInteger`

Reports whether `value` is an integer number.

## Import

```ts
import { isInteger } from "@sgx4u/number";
```

## Signature

```ts
function isInteger(value: unknown): value is number;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
isInteger(0);
// true
```

## Edge cases

A value that fails the check returns `false`.

## Related

- [`isSafeInteger`](../is-safe-integer/is-safe-integer.md) Reports whether `value` is a safe integer.
- [`parseInteger`](../parse-integer/parse-integer.md) Parses a finite integer with `parseNumber`.
