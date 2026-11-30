# `formatNumberRange`

Formats a finite numeric range. Uses `Intl.NumberFormat.formatRange` when it exists, otherwise joins the two formatted numbers with an en dash.

## Import

```ts
import { formatNumberRange } from "@sgx4u/number";
```

## Signature

```ts
function formatNumberRange(
    formatNumberRangeArguments: FormatNumberRangeArgumentsType,
): string | undefined;
```

## Parameters

### `start`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite start of the range.

### `end`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite end of the range.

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

## Examples

```ts
formatNumberRange({ start: 1, end: 2, locale: "en-US" });
// "1–2"
```

## Edge cases

A call throws a `RangeError` when `locale`, `numberingSystem`, or `roundingMode` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
