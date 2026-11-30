# `formatUnit`

Formats a finite number with an `Intl` unit.

## Import

```ts
import { formatUnit } from "@sgx4u/number";
```

## Signature

```ts
function formatUnit(
    formatUnitArguments: FormatUnitArgumentsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite number to format with `unit`.

### `unit`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** An `Intl` unit name, such as `"meter"` or `"celsius"`.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

### `unitDisplay`

- **Type:** `UnitDisplayType`
- **Required:** no
- **Default:** `"short"`
- **Meaning:** How the unit name is spelled.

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
formatUnit({ value: 12, unit: "meter", locale: "en-US" });
// "12 m"
```

## Edge cases

A call throws a `RangeError` when `unit`, `locale`, `numberingSystem`, or `roundingMode` is invalid. Input the function cannot use returns `undefined`.

## Related

- [`formatNumber`](../format-number/format-number.md) Formats a finite number with `Intl.NumberFormat`.
- [`formatBytes`](../format-bytes/format-bytes.md) Formats a byte count, or a bit count when `bits` is true.
