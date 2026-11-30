# `fromFraction`

Divides a numerator by a denominator. A denominator of zero returns `undefined`.

## Import

```ts
import { fromFraction } from "@sgx4u/number";
```

## Signature

```ts
function fromFraction(
    fromFractionArguments: FromFractionArgumentsType,
): number | undefined;
```

## Parameters

### `numerator`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Signed count of parts.

### `denominator`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Size of one part. Zero returns `undefined`.

## Examples

```ts
fromFraction({ numerator: 1, denominator: 4 });
// 0.25
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`toFraction`](../to-fraction/to-fraction.md) Approximates `value` with a continued fraction whose denominator is at most `maximumDenominator`.
