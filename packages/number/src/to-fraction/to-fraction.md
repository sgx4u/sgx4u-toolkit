# `toFraction`

Approximates `value` with a continued fraction whose denominator is at most `maximumDenominator`.

## Import

```ts
import { toFraction } from "@sgx4u/number";
```

## Signature

```ts
function toFraction(
    toFractionArguments: ToFractionArgumentsType,
): FractionType | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to approximate.

### `maximumDenominator`

- **Type:** `number`
- **Required:** no
- **Default:** `10000`
- **Meaning:** Largest allowed denominator.

## Examples

```ts
toFraction({ value: 0.5 });
// { numerator: 1, denominator: 2, }
```

## Edge cases

Input the function cannot use returns `undefined`. A non-zero value smaller than `1e-12` is still approximated when `maximumDenominator` can represent it. The default limit of `10000` is too small for those values, so they stay `0/1`.

## Related

- [`fromFraction`](../from-fraction/from-fraction.md) Divides a numerator by a denominator.
