---
"@sgx4u/boolean": minor
---

Summary: First release of @sgx4u/boolean, for parsing, formatting, and combining boolean values.

Added: `isBoolean` reports whether a value is a primitive boolean. Boxed booleans return `false`.

Added: `isTruthy` and `isFalsy` report JavaScript truthiness. They always return a boolean.

Added: `parseBoolean` recognizes primitive booleans, the numbers `0` and `1`, English tokens, and locale yes/no words. `no` uses the Norwegian Bokmål words. A structurally invalid `locale` adds no words and does not throw. Unrecognized values return `undefined`, or `fallback` when one is set.

Fixed: `parseBoolean` treats canonically equivalent spellings as the same token, so a decomposed `sí` matches locale `es` and Hangul jamo matches the composed syllable.

Fixed: `parseBoolean` accepts an English token whose `i` was uppercased as `İ`, including `DİSABLED` from `formatBoolean` with locale `tr` or `az`.

Fixed: `parseBoolean` accepts unaccented `οχι` for locale `el`. Greek uppercase of `όχι` drops the tonos, and `getBooleanWords` includes that spelling.

Fixed: `parseBoolean` with `lenient` counts a key as neighboring only when the two keys share an edge or a corner. `jes` and `go` do not match `yes` or `no`.

Fixed: `impliesPass` returns a boolean. It returned the consequent's own result, so a predicate that returned a string or a number gave back that value. `allPass`, `anyPass`, `nonePass`, `exactlyOnePass`, and `negate` already returned a boolean.

Fixed: `getBooleanWords` now lists an invalid `category` as `"truthy", "falsy", or "all"`, matching `formatBoolean` option errors. It previously omitted `or` before the last choice.

Fixed: `implies` and `impliesPass` now throw `TypeError` when the argument is an array, matching `formatBoolean`. `implies([])` previously returned `undefined`, and `impliesPass([])` threw because `antecedent` was not a function.

Added: `isParseableBoolean` reports whether `parseBoolean` would return a boolean for the same value, ignoring `fallback`.

Added: `getBooleanWords` returns the built-in truthy and falsy words. `listBooleanLocales` lists the supported language subtags.

Added: `formatBoolean` turns a boolean into a word for a style, locale, and capitalization.

Added: `not`, `toggle`, `all`, `any`, `none`, `nand`, `nor`, `xor`, `xnor`, `implies`, `exactlyOne`, `areEqual`, `countTrue`, and `isMajorityTrue` combine boolean values. A non-boolean entry returns `undefined`.

Added: `allPass`, `anyPass`, `nonePass`, `negate`, `exactlyOnePass`, and `impliesPass` combine predicate functions.

Added: `createBoolean` returns those functions with the caller's defaults bound in. Instances do not share mutable state.

Changed: `implies` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `a Map`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `parseBoolean` now throws `parseBoolean: expected "locale" to be a string, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `config.truthyWords` and `predicates[2]`.
