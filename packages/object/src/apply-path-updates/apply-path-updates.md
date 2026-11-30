# `applyPathUpdates`

Applies path writes from left to right and returns the new object.

## Import

```ts
import { applyPathUpdates } from "@sgx4u/object";
```

## Signature

```ts
function applyPathUpdates(
    applyPathUpdatesArguments: ApplyPathUpdatesArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The object to copy. `null`, primitives, and functions return `undefined`.

### `updates`

- **Type:** `Readonly<Record<string, unknown>> | readonly PathUpdateType[]`
- **Required:** yes
- **Default:**
- **Meaning:** Writes to apply from left to right. A plain object uses its own enumerable string keys as path text. An array uses each entry's `path` and `value`. Any other value returns `undefined`.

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

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How dangerous keys are written.

## Examples

```ts
applyPathUpdates({ object: { a: 1 }, updates: { "b.c": 2 } });
// { a: 1, b: { c: 2 } }
```

## Edge cases

`updates` may be a plain object whose keys are path strings, or an array of `{ path, value }` entries. Each write uses `setPathSegments`. A later write sees the earlier results. An empty path replaces the current root. An illegal path and an array entry without a path are skipped. When no write changes the value, the same object is returned. The input and `updates` are not mutated. Dangerous keys follow `prototypeKeys`. `"skip"` does not change `Object.prototype`. The call returns `undefined` when `object` is not object-like, or when `updates` is neither a plain object nor an array. A missing or non-object arguments value returns `undefined`.

`updates` is `{}` or `[]`: The same object.
A later path writes over an earlier one: The later value remains. `{ "a.b": 2, a: 1 }` leaves `{ a: 1 }`.
An empty path: Replaces the current root with that update's value.
An illegal path, or an array entry without `path`: Skipped. Other updates still run.
A sparse hole: Filled when the path is an index such as `"1"`. The input hole stays a hole.
`"__proto__.polluted": true` with the default policy: Not written. `Object.prototype` is unchanged.
`prototypeKeys: "throw"` on that path: `RangeError`. The input is unchanged.
`updates` is a `Map`, `null`, or an array that is not a list of updates and not a plain object: `undefined`. An array of malformed entries is still an array: bad entries are skipped.

Throws `RangeError` when `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.

## Related

- [`getPath`](../get-path/get-path.md) Use it when you need the value at one path.
- [`getPaths`](../get-paths/get-paths.md) Use it when you need one value per path.
- [`setPath`](../set-path/set-path.md) Use it when you need to write one path.
