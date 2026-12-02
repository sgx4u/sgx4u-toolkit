# `impliesPass`

Returns a predicate for `!antecedent(value) || consequent(value)`.

## Import

```ts
import { impliesPass } from "@sgx4u/boolean";
```

## Signature

```ts
function impliesPass<Value>(
    input: ImpliesPassInputType<Value>,
): PredicateType<Value>;
```

## Parameters

### `antecedent`

- **Type:** `PredicateType<Value>`
- **Required:** yes
- **Default:**
- **Meaning:** Called first. When it returns `false`, `consequent` is not called and the result is `true`.

### `consequent`

- **Type:** `PredicateType<Value>`
- **Required:** yes
- **Default:**
- **Meaning:** Called only when `antecedent` returns `true`.

## Examples

```ts
impliesPass({
    antecedent: (value: number) => value > 0,
    consequent: (value: number) => value < 10,
})(4);
// true
```

## Edge cases

When `antecedent` returns `false`, the result is `true` and `consequent` is not called. A truthy result from either predicate counts as `true`, and the returned predicate always returns a boolean. `impliesPass` throws `TypeError` when the argument is not a non-null object, or when either property is not a function. An array is an object whose fields are missing, so `impliesPass([])` throws `TypeError` because those fields are not functions. If either predicate throws, that exception propagates.

## Related

- [`implies`](../implies/implies.md) is the same relation for two booleans.
