# `omitPaths`

Returns a copy of `object` with the given paths removed.

## Import

```ts
import { omitPaths } from "@sgx4u/object";
```

## Signature

```ts
function omitPaths(omitPathsArguments: OmitPathsArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to copy. `null`, primitives, and functions return `undefined`.

### `paths`

- **Type:** `readonly ObjectPathType[]`
- **Required:** yes
- **Default:**
- **Meaning:** Paths to remove. Missing and illegal paths are ignored. A value that is not an array returns `undefined`.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How a string path is parsed.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used by a dot path.

## Examples

```ts
omitPaths({ object: { a: { b: 1 }, c: 2 }, paths: ["a.b"] });
// { c: 2 }
```

## Edge cases

The walk copies only the ancestors of a removed path. Unchanged subtrees keep their references. When no path is removed, the same object is returned. The input is not mutated. A plain object that becomes empty is removed from its parent, and that rule repeats, so `{ a: { b: { c: 1 } } }` without `a.b.c` becomes `{}`. The root may be an empty object. An empty array is kept. When an array element is removed, or a plain-object element becomes empty, the index is spliced out and later items shift. A hole is preserved when it is not the removed index. An empty path and an illegal path are ignored. Dangerous own keys that stay on a copied object are written with `Object.defineProperty`. `null`, primitives, and functions return `undefined`. A missing or non-object arguments value returns `undefined`.

`{ a: { b: { c: 1 } } }` without `a.b.c`: `{}`. Each emptied plain object is dropped.
`{ a: { b: 1, c: 2 } }` without `a.b`: `{ a: { c: 2 } }`.
An empty path or an illegal path: Ignored. If every path is ignored, the same object is returned.
An index past the end of an array: The array is unchanged.
A class instance that changes: The copy is a plain object. Maps, sets, and binary values are not descended into.
An own `__proto__` key that remains: Written with `Object.defineProperty`. `Object.prototype` is unchanged.
A dot path such as `[0]`: Index `0`. `[0]`, `0`, and `"0"` name the same slot.

Throws `RangeError` when `pathStyle` is unknown or `pathDelimiter` is empty.

## Related

- [`splitObject`](../split-object/split-object.md) Use it when you need both the kept and the dropped keys.
- [`pick`](../pick/pick.md) Use it when you keep a list of keys.
- [`omit`](../omit/omit.md) Use it when you drop a list of keys.
