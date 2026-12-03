---
"@sgx4u/number": minor
---

Summary: First release of @sgx4u/number, a zero-dependency library for checks, parsing, rounding, formatting, precise decimal arithmetic, statistics, random values, bases, Roman numerals, and BigInt helpers.

Added: `isFiniteNumber`, `parseNumber`, and `parseLocaleNumber` tell a real number from text. Grouped numbers such as `12,34,567.89` and `1.234,56` parse with a locale. `"25%"` parses as the ratio `0.25`.

Added: `addPrecise` makes `0.1 + 0.2` equal `0.3`. `sum` returns the correctly rounded sum of the exact values, and an empty sum is `0`.

Added: `roundNumber` rounds with the same mode names as `Intl.NumberFormat`. The default is `halfExpand`. `formatNumber`, `formatCurrency`, and `formatBytes` format finite numbers and return `undefined` for `NaN` and infinities.

Added: `createNumber` binds locale, currency, rounding, and the other defaults for one frozen set of helpers. A later call can override any of them. Two instances stay independent.

Added: `@sgx4u/number/words/en` and `@sgx4u/number/words/en-IN` spell and parse numbers, including Indian lakh and crore and an optional cheque style. The root import does not download those word lists.

Changed: `randomIntegerSecure` and `randomNumberSecure` throw `TypeError` when `crypto.getRandomValues` is missing. The message names that function and the value that was received.

Added: `ClampArgumentsType` and the other object-argument types are exported from the same entry as the function. Each object parameter is named for that function, such as `clampArguments`. A call still passes one object.

Fixed: `wrapNumber` returns `undefined` when the interval width is not finite. An infinite bound, or a finite pair whose difference overflows, used to return `NaN`.

Fixed: `toFraction` approximates a non-zero value smaller than `1e-12` when `maximumDenominator` can represent it. Those values used to become `0`.

Fixed: `mean` is rounded once from the exact values. `mean([1, 2, 2])` returned `1.666666666666667`, one and a half units in the last place away from `5 / 3`.

Fixed: `parseBytes` keeps a decimal size exact. `"16.15 MB"` gave `16149999.999999998`.

Fixed: `formatBytes` writes a size that rounds up to the next unit in that unit. `999999` gave `1,000 kB` and now gives `1 MB`.

Fixed: `parseCurrency` keeps the sign of an amount when no currency is passed. `"-$5"` returned `undefined`, and `"$5-"`, `"−$5"`, and `"($5)"` returned a positive `5`. It also reads an accounting amount in parentheses as negative when a currency is passed.

Fixed: `randomInteger` can return every integer in a span wider than `2^52`. Multiplying one sample by that span had dropped about half of the integers next to the safe-integer limit. A span that wide may read `random` more than once. A narrower span still uses one sample. `createSeededRandom` uses the same draw.

Fixed: `randomNumber` and `randomNumberSecure` sample across a range wider than the largest double, and so does the `randomNumber` of `createSeededRandom`. They returned the upper bound for almost every sample and `NaN` for a sample of `0`.

Fixed: `median`, `getQuantile`, `getPercentile`, `getQuartiles`, and `getInterquartileRange` return a finite value for two values near the largest double. They returned `Infinity`.

Fixed: `fromRomanNumeral` accepts an extended numeral only in the spelling `toRomanNumeral` writes. `"(IV)MMM"`, `"(III)"`, and `"(I)"` are now `undefined`. They were read as `7000`, `3000`, and `1000`.

Fixed: `toBase`, `fromBase`, `parseBinary`, `parseOctal`, and `parseHexadecimal` run in near-linear time on very large integers. A 400,000-bit integer took about 12 seconds in `toBase`.

Breaking: `formatCompactNumber` no longer accepts `notation`.

```js
formatCompactNumber({ value: 1200, compactDisplay: "short" });
```

The function always formats in compact notation. A `notation` field was ignored.

Changed: `clamp`, `formatCurrency`, `createRange`, and the other throwing exports now throw in one expected-received shape, such as `clamp: expected "lower" not to be greater than "upper", but received lower 2, upper 1.` `createNumber` config fields use paths such as `config.locale`. Shared validators take the public function name from the caller. Error classes are unchanged.
