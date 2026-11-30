# `anyPass`

Returns a predicate that is true when any predicate is true, and an empty list is always false.

## Import

```ts
import { anyPass } from "@sgx4u/boolean";
```

## Signature

```ts
function anyPass<Value>(
    predicates: readonly PredicateType<Value>[],
): PredicateType<Value>;
```

## Parameters

### `predicates`

- **Type:** `readonly PredicateType<Value>[]`
- **Required:** yes
- **Default:**
- **Meaning:** Predicates called left to right with the same value. Evaluation stops at the first `true`. The list is not copied or mutated. The returned predicate does not narrow `Value`.

## Examples

```ts
anyPass([])(1);
// false

anyPass([(value: number) => value < 0, (value: number) => value > 10])(12);
// true
```

## Edge cases

An empty list returns a predicate that is always `false`. `anyPass` throws `TypeError` when `predicates` is not an array, or when any entry is not a function. That throw happens when the combinator is built, not when the returned predicate runs. A predicate that throws does so on its own.

## Related

- [`any`](../any/any.md) combines booleans instead of predicates.
- [`allPass`](../all-pass/all-pass.md) requires every predicate to be true.
- [`nonePass`](../none-pass/none-pass.md) is true when no predicate is true.
