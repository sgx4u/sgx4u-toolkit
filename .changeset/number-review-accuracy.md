---
"@sgx4u/number": patch
---

Summary: Significant-digit rounding, the mean, byte sizes, and currency text give correct results where they were off by a digit, lost a sign, or crossed a unit boundary.

Fixed: `toSignificantDigits` rounds the exact value. It divided by a power of ten and multiplied back, so `12345` to 4 digits gave `12340` instead of `12350`, and about one result in four carried a stray trailing digit, such as `0.30000000000000004` for `0.3`.

Fixed: `mean` is rounded once from the exact values. `mean([1, 2, 2])` returned `1.666666666666667`, one and a half units in the last place away from `5 / 3`.

Fixed: `parseBytes` keeps a decimal size exact. `"16.15 MB"` gave `16149999.999999998`.

Fixed: `formatBytes` writes a size that rounds up to the next unit in that unit. `999999` gave `1,000 kB` and now gives `1 MB`.

Fixed: `parseCurrency` keeps the sign of an amount when no currency is passed. `"-$5"` returned `undefined`, and `"$5-"`, `"−$5"`, and `"($5)"` returned a positive `5`. It also reads an accounting amount in parentheses as negative when a currency is passed.
