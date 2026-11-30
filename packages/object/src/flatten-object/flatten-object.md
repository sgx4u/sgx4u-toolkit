# `flattenObject`

Flattens a plain object or array into a record of leaf values.

## Import

```ts
import { flattenObject } from "@sgx4u/object";
```

## Signature

```ts
function flattenObject(
    flattenObjectArguments: FlattenObjectArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The plain object or array to flatten. `null` and primitives return `undefined`.

### `delimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** The separator written between path segments.

### `maxDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `Infinity`
- **Meaning:** How many edges may be walked. When the next edge would pass this depth, the current value is stored at the current prefix. `0` stores the root at `prefix`, or at `""` when `prefix` is empty. An empty plain object or array at the root still returns `{}` because it has no edges.

### `arrays`

- **Type:** `FlattenArraysType`
- **Required:** no
- **Default:** `"index"`
- **Meaning:** How arrays are flattened.

### `circular`

- **Type:** `CircularPolicyType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** What to do when a nested value points at an ancestor. `"skip"` omits that edge. `"throw"` raises `RangeError`. `"preserve"` and `"replace"` also omit the edge: a flat record cannot point back at an ancestor. A value stored whole because of `maxDepth` or `arrays: "keep"` keeps its original reference.

### `prefix`

- **Type:** `string`
- **Required:** no
- **Default:** `""`
- **Meaning:** Text placed before every key. A non-empty prefix is joined with `delimiter`.

## Examples

```ts
flattenObject({ object: { user: { name: "Ada" } } });
// { "user.name": "Ada" }

flattenObject({ object: { a: [10, { b: 20 }] } });
// { "a.0": 10, "a.1.b": 20 }

flattenObject({ object: { a: {} } });
// { a: {} }
```

## Edge cases

Keys are joined with `delimiter`. Array indexes are decimal strings when `arrays` is `"index"`. `"keep"` stores each array as a value. Depth counts edges. The value at the current prefix is stored when another edge would pass `maxDepth`. An empty container at the root returns `{}`. A nested empty plain object or empty array is stored as a value. A cycle omits the edge that points back; `"throw"` raises `RangeError` instead. `"preserve"` and `"replace"` omit that edge too, because the flat record cannot point back. A result key of `"__proto__"`, `"prototype"`, or `"constructor"` is skipped. The input is not mutated. `null` and primitives return `undefined`.

The default `"skip"` omits the edge that points at an ancestor. `"throw"` raises `RangeError`. `"preserve"` and `"replace"` also omit that edge: a flat record cannot point back at an ancestor. A value stored whole because of `maxDepth`, or because `arrays` is `"keep"`, keeps the original reference, so a cycle inside that value stays inside it.

A result key of `"__proto__"`, `"prototype"`, or `"constructor"` is skipped. A longer key such as `"__proto__.polluted"` is an ordinary string. `null` and primitives return `undefined`. Unknown `arrays` or `circular`, an empty `delimiter`, a negative `maxDepth`, and a non-string `prefix` throw `RangeError`. The input is not mutated.

Throws `RangeError` when `delimiter`, `maxDepth`, `arrays`, `prefix`, or `circular` is invalid, or when a cycle is rejected.

## Related

- [`unflattenObject`](../unflatten-object/unflatten-object.md) Use it when you want to rebuild nesting from those keys.
