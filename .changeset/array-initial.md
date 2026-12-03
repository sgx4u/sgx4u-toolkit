---
"@sgx4u/array": minor
---

Summary: First release of @sgx4u/array.

Added: `createArray` returns immutable array helpers with shared defaults for `equals`, locale-aware sorting, and `random`.

The root entry covers guards, slicing, grouping, sets, sorting, updates, reshape, generation, sampling, aggregation, pagination, and sequence diff. `@sgx4u/array/async` adds concurrent async iteration. `@sgx4u/array/combinatorics` adds products, combinations, permutations, the power set, and pairs.

Fixed: `flattenDeep` skips an array that is already an ancestor, so a cycle does not loop.
Fixed: `groupBy` stores a `__proto__` key as an own property.
Fixed: `groupByKeys` stores a `__proto__` key as an own property.
Fixed: `countBy` stores a `__proto__` key as an own property.
Fixed: `indexBy` stores a `__proto__` key as an own property.
Fixed: `zipToObject` stores a `__proto__` key as an own property.
Fixed: `diffArraySequence` and `getLongestCommonSubsequence` compare a shared leading run once instead of building table rows for it, so two equal arrays, or an array with items appended, take time and memory proportional to their length. The returned patch and subsequence are unchanged, including which items they hold.

Fixed: `updateWhere` passes the source array to `predicate`.
Fixed: `getWindowAggregates` throws `RangeError` when `aggregate` is omitted.
Fixed: `sortNatural` uses a call or `createArray` collator `sensitivity` instead of always comparing with `"variant"`.
