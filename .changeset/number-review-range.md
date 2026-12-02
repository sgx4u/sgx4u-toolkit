---
"@sgx4u/number": patch
---

Summary: Interpolation, remapping, random numbers, and quantiles work across ranges wider than the largest double, Roman numerals have one accepted spelling, and big-integer bases run in near-linear time.

Fixed: `interpolateLinear`, `interpolateInverse`, `interpolateAlongValues`, `remapRange`, `normalize`, and `damp` no longer overflow for a range wider than the largest double. `normalize` returned `NaN` and `remapRange` returned a wrong number there. A result outside the double range is now `undefined`. `interpolateLinear({ start: 1e16, end: 1, amount: 1 })` returns `end`, `1`, instead of `0`.

Fixed: `randomNumber` and `randomNumberSecure` sample across a range wider than the largest double, and so does the `randomNumber` of `createSeededRandom`. They returned the upper bound for almost every sample and `NaN` for a sample of `0`.

Fixed: `median`, `getQuantile`, `getPercentile`, `getQuartiles`, and `getInterquartileRange` return a finite value for two values near the largest double. They returned `Infinity`.

Fixed: `fromRomanNumeral` accepts an extended numeral only in the spelling `toRomanNumeral` writes. `"(IV)MMM"`, `"(III)"`, and `"(I)"` are now `undefined`. They were read as `7000`, `3000`, and `1000`.

Fixed: `toBase`, `fromBase`, `parseBinary`, `parseOctal`, and `parseHexadecimal` run in near-linear time on very large integers. A 400,000-bit integer took about 12 seconds in `toBase`.
