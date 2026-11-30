# `unsetPath`

Returns a copy of `object` with `path` removed.

## Import

```ts
import { unsetPath } from "@sgx4u/object";
```

## Signature

```ts
function unsetPath(unsetPathArguments: UnsetPathArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The object to copy. `null`, primitives, and functions return `undefined`.

### `path`

- **Type:** `ObjectPathType`
- **Required:** yes
- **Default:**
- **Meaning:** The path to remove. An illegal path returns `undefined`. A missing path returns `object`.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How a string `path` is parsed.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used by a dot path.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How dangerous keys are treated.

## Examples

```ts
unsetPath({ object: { a: { b: 1, c: 2 } }, path: "a.b" });
// { a: { c: 2 } }
```

## Edge cases

A missing path returns the same object. An empty path does not remove the root and returns the same object. The input is not mutated. Empty parent objects are left in place; use `omitPaths` when those parents should disappear. When the parent is an array and the last segment is an index, that index is spliced out and later items shift left. A hole is spliced the same way. An index past the end leaves the array unchanged. An illegal path returns `undefined`. `null`, primitives, and functions return `undefined`. Dangerous keys follow `prototypeKeys`. `"throw"` raises `RangeError`. `"skip"` leaves the dangerous key in place. A missing or non-object arguments value returns `undefined`.

The path is missing: The same object.
An empty path: The same object. The root is not removed.
`[1, 2, 3]` without index `0`: `[2, 3]`. The input array is unchanged.
A sparse hole at the removed index: Spliced. Later items shift, and the hole does not become `undefined`.
An index past the end: The same array.
A path such as `__proto__.polluted` with the default policy: The same object. `Object.prototype` is unchanged.
A dot path such as `[0]`: Index `0`. `[0]`, `0`, and `"0"` name the same slot.

Throws `RangeError` when `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.

## Related

- [`updatePath`](../update-path/update-path.md) Use it when the next value is computed from the current one.
- [`hasPath`](../has-path/has-path.md) Use it when you only need to know that the path exists.
- [`applyPathUpdates`](../apply-path-updates/apply-path-updates.md) Use it when you have several writes.
