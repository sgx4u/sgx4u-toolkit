# `createNumber`

Returns a frozen set of the root number helpers with defaults bound in. A call can still override any bound field. Two instances do not share user-visible state. Word helpers stay on their locale subpaths.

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

## Options

### `locale`

- **Type:** `string | readonly string[]`
- **Default:** Runtime locale
- **Meaning:** Locale passed to `Intl` when a call omits `locale`.

### `currency`

- **Type:** `string`
- **Default:** None
- **Meaning:** Currency used when a call omits `currency`.

### `currencyDisplay`

- **Type:** `"symbol" | "narrowSymbol" | "code" | "name"`
- **Default:** `"symbol"`
- **Meaning:** How a currency is shown.

### `roundingMode`

- **Type:** `RoundingModeType`
- **Default:** `"halfExpand"`
- **Meaning:** Rounding mode when a call omits one.

### `useGrouping`

- **Type:** `boolean | "always" | "min2" | "auto"`
- **Default:** `"auto"`
- **Meaning:** Digit grouping.

### `numberingSystem`

- **Type:** `string`
- **Default:** Runtime default
- **Meaning:** Numbering system passed to `Intl`.

### `compactDisplay`

- **Type:** `"short" | "long"`
- **Default:** `"short"`
- **Meaning:** Compact suffix length.

### `signDisplay`

- **Type:** `"auto" | "always" | "exceptZero" | "negative" | "never"`
- **Default:** `"auto"`
- **Meaning:** Which signs to show.

### `trailingZeroDisplay`

- **Type:** `"auto" | "stripIfInteger"`
- **Default:** `"auto"`
- **Meaning:** Trailing zeros on integers.

### `byteStandard`

- **Type:** `"SI" | "IEC"`
- **Default:** `"SI"`
- **Meaning:** Byte scale for `formatBytes`. `parseBytes` keeps `"auto"` unless this field is set.

### `random`

- **Type:** `() => number`
- **Default:** `Math.random`
- **Meaning:** Float in `[0, 1)` for non-secure random helpers.

### `absoluteTolerance`

- **Type:** `number`
- **Default:** `0`
- **Meaning:** Absolute difference that still counts as equal.

### `relativeTolerance`

- **Type:** `number`
- **Default:** `Number.EPSILON * 8`
- **Meaning:** Relative difference that still counts as equal.

### `percentileMethod`

- **Type:** `QuantileMethodType`
- **Default:** `"linear"`
- **Meaning:** Method for percentiles, quantiles, and the instance quartiles.

## Examples

```ts
const numbers = createNumber({
    locale: "en-IN",
    currency: "INR",
    roundingMode: "halfEven",
});
numbers.formatCurrency({ value: 100000 });
numbers.roundNumber({ value: 2.5 }); // 2
numbers.formatCurrency({ value: 1, currency: "USD" });
```

## Edge cases

- An invalid locale, currency, numbering system, or option throws `RangeError`.
- `random` must be a function. Anything else throws `TypeError`.
- `formatCurrency` throws when neither the call nor the config provides `currency`.
- The instance is frozen. There is no module-level mutable locale or generator.

## Related

- `formatCurrency`
- `roundNumber`
- `areAlmostEqual`
