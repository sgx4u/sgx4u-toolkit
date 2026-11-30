# `allPass`

Returns a predicate that is true when every predicate is true, and an empty list is always true.

## Import

```ts
import { allPass } from "@sgx4u/boolean";
```

## Signature

```ts
function allPass<Value>(
    predicates: readonly PredicateType<Value>[],
): PredicateType<Value>;
```

## Parameters

### `predicates`

- **Type:** `readonly PredicateType<Value>[]`
- **Required:** yes
- **Default:**
- **Meaning:** Predicates called left to right with the same value. Evaluation stops at the first `false`. The list is not copied or mutated. The returned predicate does not narrow `Value`.

## Examples

```ts
allPass([])(1);
// true

allPass([(value: number) => value > 0, (value: number) => value < 10])(4);
// true
```

## Edge cases

An empty list returns a predicate that is always `true`. `allPass` throws `TypeError` when `predicates` is not an array, or when any entry is not a function. That throw happens when the combinator is built, not when the returned predicate runs. A predicate that throws does so on its own. The combinator does not catch it.

## Related

- [`all`](../all/all.md) combines booleans instead of predicates.
- [`anyPass`](../any-pass/any-pass.md) is true when any predicate is true.
- [`nonePass`](../none-pass/none-pass.md) is true when no predicate is true.
