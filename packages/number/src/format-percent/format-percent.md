# `formatPercent`

Formats a ratio as a percent. `0.25` is 25 percent. This is the opposite direction from `parsePercent`.

## Import

```ts
import { formatPercent } from "@sgx4u/number";
```

## Signature

```ts
function formatPercent(
    formatPercentArguments: FormatPercentArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The ratio to format. `0.25` is 25 percent.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `minimumFractionDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Minimum number of digits after the decimal point.

### `maximumFractionDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Maximum number of digits after the decimal point.

### `minimumSignificantDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Minimum number of significant digits.

### `maximumSignificantDigits`

- **Type:** `number`
- **Required:** no
- **Default:** The `Intl` default for the locale.
- **Meaning:** Maximum number of significant digits.

### `useGrouping`

- **Type:** `UseGroupingType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** When grouping separators are shown.

### `numberingSystem`

- **Type:** `string`
- **Required:** no
- **Default:** The locale default.
- **Meaning:** Numbering system passed to `Intl`, such as `"latn"` or `"arab"`.

### `roundingMode`

- **Type:** `RoundingModeType`
- **Required:** no
- **Default:** `"halfExpand"`
- **Meaning:** How halfway cases round.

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

### `notation`

- **Type:** `NumberNotationType`
- **Required:** no
- **Default:** `"standard"`
- **Meaning:** Notation for large and small numbers.

### `compactDisplay`

- **Type:** `CompactDisplayType`
- **Required:** no
- **Default:** `"short"`
- **Meaning:** Compact suffix length.

## Examples

```ts
formatPercent({ value: 0.25, locale: "en-US" });
// "25%"
```

## Edge cases

A call throws a `RangeError` when `locale`, `numberingSystem`, or `roundingMode` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`parsePercent`](../parse-percent/parse-percent.md) Parses a percentage into a ratio.
- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
