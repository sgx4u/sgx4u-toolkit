# `isMatch`

Reports whether `object` has at least the structure in `specification`.

## Import

```ts
import { isMatch } from "@sgx4u/object";
```

## Signature

```ts
function isMatch(isMatchArguments: IsMatchArgumentsType): boolean;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to test. A non-object returns `false`.

### `specification`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The required structure. Extra keys on `object` are allowed. `null` matches only `null`.

## Examples

```ts
isMatch({ object: { a: 1, b: 2 }, specification: { b: 2 } });
// true

isMatch({ object: [1, 2, 3], specification: [1, 2] });
// true
```

## Edge cases

Extra keys on `object` are allowed. Nested plain objects recurse. Arrays match by index and may be longer than the specification. Primitives, and any specification that is not a plain object or an array, use deep equality. `null` matches only `null`. A hole in a specification array adds no constraint. The function does not throw.

Plain object: Every own enumerable string key must match. Extra keys on `object` are allowed.
Array: Matched by index. A shorter object array fails.
`null`: `true` only when `object` is `null`.
Primitive, `Date`, `Map`, or class instance: Deep equality.
`{}`: `true` for every `object`, including `null` and primitives.
Argument is not an object: `false`.

## Related

- [`isMatchWith`](../is-match-with/is-match-with.md) Use it when a comparator should decide some steps of that partial match.
- [`isEqual`](../is-equal/is-equal.md) Use it when the comparison is deep.
- [`isShallowEqual`](../is-shallow-equal/is-shallow-equal.md) Use it when only one level should be compared.
