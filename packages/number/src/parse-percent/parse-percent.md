# `parsePercent`

Parses a percentage into a ratio. `"25%"`, `"25 %"`, `"25"`, and `25` are all `0.25`. This is the form-input direction. `formatPercent` takes a ratio instead.

## Import

```ts
import { parsePercent } from "@sgx4u/number";
```

## Signature

```ts
function parsePercent(
    parsePercentArguments: ParsePercentArgumentsType,
): number | undefined;
```

## Parameters

### `value`

- **Type:** `string | number`
- **Required:** yes
- **Default:**
- **Meaning:** A percentage as text or a number. `"25%"`, `"25"`, and `25` are all `0.25`.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale or locale list passed to `Intl`.

## Examples

```ts
parsePercent({ value: "25%" });
// 0.25
```

## Edge cases

A call throws a `RangeError` when `locale` is not a valid locale. Input the function cannot use returns `undefined`.

## Related

- [`formatPercent`](../format-percent/format-percent.md) Formats a ratio as a percent.
- [`parseLocaleNumber`](../parse-locale-number/parse-locale-number.md) Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.
