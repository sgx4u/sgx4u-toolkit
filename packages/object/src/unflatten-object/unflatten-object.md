# `unflattenObject`

Rebuilds a nested object from a flat record of paths.

## Import

```ts
import { unflattenObject } from "@sgx4u/object";
```

## Signature

```ts
function unflattenObject(
    unflattenObjectArguments: UnflattenObjectArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A flat record whose keys are paths. `null`, primitives, and arrays return `undefined`.

### `delimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** The separator between path segments.

### `arrays`

- **Type:** `UnflattenArraysType`
- **Required:** no
- **Default:** `"auto"`
- **Meaning:** How integer segments become arrays.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** What to do with `__proto__`, `prototype`, and `constructor` segments. `"skip"` drops the whole flat key. `"throw"` raises `RangeError`. `"keep"` writes an own data property and does not walk `Object.prototype`.

## Examples

```ts
unflattenObject({ object: { "user.name": "Ada" } });
// { user: { name: "Ada" } }

unflattenObject({ object: { "a.0": "x", "a.1": "y" } });
// { a: ["x", "y"] }
```

## Edge cases

Each own enumerable key is split on `delimiter`. The tree is built from plain objects, then integer keys become arrays. `"auto"` converts a node only when its keys are exactly `"0"` through `"n-1"` with no holes. `"always"` converts a node whose keys are all canonical integers and keeps holes. `"never"` leaves every node as an object. An empty node stays an object. A dangerous segment is skipped, thrown, or written as an own data property according to `prototypeKeys`. A flat key is dropped as a whole when `"skip"` sees a dangerous segment, so no empty parent is left behind. Leaf values are stored as-is. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`"__proto__"`, `"prototype"`, and `"constructor"` are dangerous segments. `"skip"`, the default, drops the whole flat key, so `"__proto__.polluted"` and `"constructor.prototype.polluted"` do not set `({}).polluted` and do not leave an empty parent. `"throw"` raises `RangeError`. `"keep"` writes an own data property with `Object.defineProperty` and does not assign through `Object.prototype`.

`null`, primitives, and arrays return `undefined`. Unknown `arrays` or `prototypeKeys`, and an empty `delimiter`, throw `RangeError`. The input is not mutated.

Throws `RangeError` when `delimiter`, `arrays`, or `prototypeKeys` is invalid, or a dangerous segment is rejected.

## Related

- [`flattenObject`](../flatten-object/flatten-object.md) Use it when you want leaf values keyed by path.
