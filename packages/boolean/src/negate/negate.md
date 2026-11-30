# `negate`

Returns a predicate that negates `predicate`.

## Import

```ts
import { negate } from "@sgx4u/boolean";
```

## Signature

```ts
function negate<Value>(predicate: PredicateType<Value>): PredicateType<Value>;
```

## Parameters

### `predicate`

- **Type:** `PredicateType<Value>`
- **Required:** yes
- **Default:**
- **Meaning:** The predicate to invert. The original function is not mutated. The returned predicate does not narrow `Value`.

## Examples

```ts
negate((value: number) => value > 0)(-1);
// true
```

## Edge cases

`negate` throws `TypeError` when `predicate` is not a function. The message names `predicate` and the value received. If the wrapped predicate throws, that exception propagates. The combinator does not catch it.

## Related

- [`not`](../not/not.md) negates a boolean value instead of a predicate.
