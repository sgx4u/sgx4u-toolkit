# `pickPaths`

Rebuilds an object that contains only the given paths.

## Import

```ts
import { pickPaths } from "@sgx4u/object";
```

## Signature

```ts
function pickPaths(pickPathsArguments: PickPathsArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to project. `null`, primitives, and functions return `undefined`. Arrays are rebuilt as arrays.

### `paths`

- **Type:** `readonly ObjectPathType[]`
- **Required:** yes
- **Default:**
- **Meaning:** Paths to copy. Missing and illegal paths are left out. A value that is not an array returns `undefined`.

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
pickPaths({ object: { a: { b: 1, c: 2 }, d: 3 }, paths: ["a.b", "d"] });
// { a: { b: 1 }, d: 3 }
```

## Edge cases

Each path is read with `readPathSegments` and copied into the result, from left to right. A missing path, an illegal path, and an empty path are left out. A later path overwrites an earlier one when they select the same location. Leaf values keep their references. The input is not mutated. Every container on the way is created to match the container it came from, so an object stays an object even when its key looks like an index, and an array stays an array. The result is a new plain object, or a new array when `object` is an array. Dangerous keys are skipped, so a path such as `__proto__.polluted` is not copied and does not change `Object.prototype`. `null`, primitives, and functions return `undefined`. A missing or non-object arguments value returns `undefined`.

A missing, empty, or illegal path: Omitted. If nothing is copied, the result is a new empty object or a new empty array.
Two paths write the same location: The later path wins.
A sparse hole: Not copied. Other indexes stay holes until a selected index fills them.
`__proto__`, `prototype`, or `constructor`: Skipped. `Object.prototype` is unchanged.
An object key that looks like an index, such as `users.42.name`: The container stays an object. It is not turned into an array.
A dot path such as `a[0].b`: `a[0].b` is the key `a`, index `0`, then the key `b`.

Throws `RangeError` when `pathStyle` is unknown or `pathDelimiter` is empty.

## Related

- [`omitPaths`](../omit-paths/omit-paths.md) Use it when you drop nested paths.
- [`splitObject`](../split-object/split-object.md) Use it when you need both the kept and the dropped keys.
- [`pick`](../pick/pick.md) Use it when you keep a list of keys.
