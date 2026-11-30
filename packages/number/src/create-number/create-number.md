# `createNumber`

Returns a frozen set of root number helpers with `config` bound in. Per-call properties override the bound values. Instances do not share user-visible state. Word-list helpers are not included.

## Import

```ts
import { createNumber } from "@sgx4u/number";
```

## Signature

```ts
function createNumber<Config extends NumberConfigType = NumberConfigType>(
    config?: Config,
): NumberInstanceType<Config>;
```

## Parameters

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale.
- **Meaning:** Locale or locale list passed to `Intl` when a call omits `locale`.

### `currency`

- **Type:** `string`
- **Required:** no
- **Default:** None.
- **Meaning:** Currency code used when a call omits `currency`. Currency formatting still throws when neither the call nor the config provides one.

### `currencyDisplay`

- **Type:** `CurrencyDisplayType`
- **Required:** no
- **Default:** `"symbol"`
- **Meaning:** How a currency amount shows its unit.

### `roundingMode`

- **Type:** `RoundingModeType`
- **Required:** no
- **Default:** `"halfExpand"`
- **Meaning:** Rounding mode used when a call omits one.

### `useGrouping`

- **Type:** `UseGroupingType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** When grouping separators are shown.

### `numberingSystem`

- **Type:** `string`
- **Required:** no
- **Default:** The locale default.
- **Meaning:** Numbering system passed to `Intl` when a call omits one.

### `compactDisplay`

- **Type:** `CompactDisplayType`
- **Required:** no
- **Default:** `"short"`
- **Meaning:** Compact suffix length.

### `signDisplay`

- **Type:** `SignDisplayType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** Which signs to show.

### `trailingZeroDisplay`

- **Type:** `TrailingZeroDisplayType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** Whether trailing zeros stay on integers.

### `byteStandard`

- **Type:** `ByteStandardType`
- **Required:** no
- **Default:** `"SI"`
- **Meaning:** Byte scale used by byte helpers on the instance.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Generator for non-secure random helpers. Must return a number in `[0, 1)`.

### `absoluteTolerance`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** Absolute difference that still counts as equal.

### `relativeTolerance`

- **Type:** `number`
- **Required:** no
- **Default:** `Number.EPSILON * 8`
- **Meaning:** Relative difference that still counts as equal, scaled by the larger magnitude.

### `percentileMethod`

- **Type:** `QuantileMethodType`
- **Required:** no
- **Default:** `"linear"`
- **Meaning:** Quantile method used when a call omits `method`.

## Examples

```ts
const numbers = createNumber({ locale: "en-US", currency: "USD" });
numbers.formatCurrency({ value: 12 });
// "$12.00"
```

## Edge cases

A call throws a `RangeError` when a locale, currency, numbering system, or option value is invalid. A call throws a `TypeError` when `random` is not a function.

## Related

- [`formatCurrency`](../format-currency/format-currency.md) Formats a finite amount as currency.
- [`roundNumber`](../round-number/round-number.md) Rounds `value` to `precision` decimal places.
- [`areAlmostEqual`](../are-almost-equal/are-almost-equal.md) Reports whether two finite numbers are within the absolute or relative tolerance.
