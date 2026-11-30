# `exactlyOnePass`

Returns a predicate that is true when exactly one predicate is true, and an empty list is always false.

## Import

```ts
import { exactlyOnePass } from "@sgx4u/boolean";
```

## Signature

```ts
function exactlyOnePass<Value>(
    predicates: readonly PredicateType<Value>[],
): PredicateType<Value>;
```

## Parameters

### `predicates`

- **Type:** `readonly PredicateType<Value>[]`
- **Required:** yes
- **Default:**
- **Meaning:** Predicates called left to right with the same value. Evaluation can stop once a second predicate returns `true`. The list is not copied or mutated. The returned predicate does not narrow `Value`.

## Examples

```ts
exactlyOnePass([])(1);
// false

exactlyOnePass([(value: number) => value > 0, (value: number) => value > 10])(
    4,
);
// true
```

## Edge cases

An empty list returns a predicate that is always `false`. Two or more matches make the result `false`. `exactlyOnePass` throws `TypeError` when `predicates` is not an array, or when any entry is not a function. That throw happens when the combinator is built, not when the returned predicate runs. A predicate that throws does so on its own.

## Related

- [`exactlyOne`](../exactly-one/exactly-one.md) combines booleans instead of predicates.
- [`anyPass`](../any-pass/any-pass.md) is true when any predicate is true, including more than one.
