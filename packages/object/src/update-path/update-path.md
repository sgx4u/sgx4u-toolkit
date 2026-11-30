# `updatePath`

Returns a copy of `object` with the value at `path` replaced.

## Import

```ts
import { updatePath } from "@sgx4u/object";
```

## Signature

```ts
function updatePath(updatePathArguments: UpdatePathArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The object to copy. `null`, primitives, and functions return `undefined`. The updater is not called for those values.

### `path`

- **Type:** `ObjectPathType`
- **Required:** yes
- **Default:**
- **Meaning:** The path to read and then write. An illegal path returns `undefined`.

### `updater`

- **Type:** `(current: unknown) => unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Receives the current value, or `undefined` when the path is missing, and returns the next value.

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
- **Meaning:** How dangerous keys are written. The read treats `"throw"` as `"skip"`.

## Examples

```ts
updatePath({
    object: { count: 1 },
    path: "count",
    updater: (value) => Number(value) + 1,
});
// { count: 2 }
```

## Edge cases

The current value is read and passed to `updater`. A missing path passes `undefined`. The returned value is written with the same rules as `setPath`. When that write does not change the object, the same object is returned. The input is not mutated. `updater` is not called when `object` is not object-like or the path text is illegal; those calls return `undefined`. An updater that is not a function raises `TypeError` before the options are checked. Dangerous keys follow `prototypeKeys` on the write. The read treats `"throw"` as `"skip"`, then the write raises if a dangerous key is rejected. A missing or non-object arguments value raises `TypeError`.

The updater returns the current value: The same object.
The path is missing: `updater(undefined)` is called, and the returned value is stored.
A sparse hole: The updater receives `undefined`, then the hole is filled.
`updater` is not a function: `TypeError`, before the options are checked.
`prototypeKeys: "throw"` on a dangerous path: The updater runs, then `RangeError` is raised. The input is unchanged and `Object.prototype` is unchanged.
A dot path such as `[1]`: `undefined`. The updater is not called. Use the index `1`.

Throws `RangeError` when `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.

## Related

- [`hasPath`](../has-path/has-path.md) Use it when you only need to know that the path exists.
- [`applyPathUpdates`](../apply-path-updates/apply-path-updates.md) Use it when you have several writes.
- [`getPath`](../get-path/get-path.md) Use it when you need the value at one path.
