---
"@sgx4u/string": patch
---

Summary: Count Damerau-Levenshtein edits between a swapped pair, and skip shared ends in edit distances.

Fixed: `getDamerauLevenshteinDistance` returns the unrestricted Damerau-Levenshtein distance. Text inserted between a swapped pair is now counted once, so `"ca"` to `"abc"` is 2 instead of 3, and the distance obeys the triangle inequality. `getLevenshteinDistance` and `getDamerauLevenshteinDistance` skip the prefix and suffix both strings share, so equal or nearly equal long strings no longer take time proportional to the product of their lengths.
