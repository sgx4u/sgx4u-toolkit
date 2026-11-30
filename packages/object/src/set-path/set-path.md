# `setPath`

Returns a copy of `object` with `value` stored at `path`.

## Import

```ts
import { setPath } from "@sgx4u/object";
```

## Signature

```ts
function setPath(setPathArguments: SetPathArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The object to copy. `null`, primitives, and functions return `undefined`. Arrays are objects and are copied.

### `path`

- **Type:** `ObjectPathType`
- **Required:** yes
- **Default:**
- **Meaning:** Where to store `value`. An illegal path returns `undefined`.

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to store. It is not cloned.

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
- **Meaning:** How dangerous keys are written.

## Examples

```ts
setPath({ object: { a: { b: 1 } }, path: "a.c", value: 2 });
// { a: { b: 1, c: 2 } }
```

## Edge cases

Ancestors on the path are copied. Unchanged subtrees keep their references. When the stored value is already the value at that path, the same object is returned. The input is not mutated. A missing parent is created: a following index creates an array, and any other segment creates a plain object. An empty path replaces the root, and that replacement is returned even when it is not an object. An illegal path returns `undefined`. `null`, primitives, and functions return `undefined`. Arrays are copied. Dangerous keys follow `prototypeKeys`. `"skip"` drops the key and can also drop a dangerous own key while copying an ancestor. `"keep"` writes an own data property and does not change `Object.prototype`. `"throw"` raises `RangeError` and writes nothing. A missing or non-object arguments value returns `undefined`.

The value at the path is already `value`: The same object.
An empty path: Replaces the root. The replacement is returned even when it is not an object. The same root is returned when the replacement is that root.
A sparse hole: Filled. Other holes stay holes.
`prototypeKeys: "skip"`: The dangerous key is not written. A copy of an ancestor can also drop an existing dangerous own key. `Object.prototype` is unchanged.
`prototypeKeys: "keep"`: An own data property is defined. `Object.prototype` is unchanged.
`prototypeKeys: "throw"`: `RangeError`. Nothing is written on the input.
A dot path such as `a[0].b`: The path is applied. `a[0].b` is the key `a`, index `0`, then the key `b`.
A missing object under a null-prototype parent: The new object is null-prototype too.

Throws `RangeError` when `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.

## Related

- [`unsetPath`](../unset-path/unset-path.md) Use it when you need to delete one path.
- [`updatePath`](../update-path/update-path.md) Use it when the next value is computed from the current one.
- [`hasPath`](../has-path/has-path.md) Use it when you only need to know that the path exists.
