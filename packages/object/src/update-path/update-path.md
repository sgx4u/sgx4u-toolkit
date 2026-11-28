# `updatePath`

Reads the value at `path` and writes `updater(current)`. A missing path passes `undefined`. The write follows `setPath`: ancestors are copied, an unchanged value returns the same object, and the input is not mutated.

The updater is not called when `object` is not object-like or the path text is illegal. Those calls return `undefined`.

## Import

```ts
import { updatePath } from "@sgx4u/object";
```

## Signature

```ts
function updatePath(updatePathArguments: UpdatePathArgumentsType): unknown;
```

## Options

### `object`

- **Type:** `unknown`
- **Default:**
- **Meaning:** Object to copy. A non-object returns `undefined`.

### `path`

- **Type:** `ObjectPathType`
- **Default:**
- **Meaning:** Path to read and write. An illegal path returns `undefined`.

### `updater`

- **Type:** `(current: unknown) => unknown`
- **Default:**
- **Meaning:** Receives the current value, or `undefined` when the path is missing.

### `pathStyle`

- **Type:** `"dot"` or `"json-pointer"`
- **Default:** `"dot"`
- **Meaning:** How a string path is parsed. An unknown value raises `RangeError`.

### `pathDelimiter`

- **Type:** `string`
- **Default:** `"."`
- **Meaning:** Separator for a dot path. An empty string raises `RangeError`.

### `prototypeKeys`

- **Type:** `"skip"`, `"throw"`, or `"keep"`
- **Default:** `"skip"`
- **Meaning:** How dangerous keys are written. The read treats `"throw"` as `"skip"`, then the write raises if the key is rejected.

## Example

```ts
updatePath({
    object: { count: 1 },
    path: "count",
    updater: (value) => Number(value) + 1,
});
// { count: 2 }
```

## Edge cases

| Case                                         | Result                                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| The updater returns the current value        | The same object.                                                                                           |
| The path is missing                          | `updater(undefined)` is called, and the returned value is stored.                                          |
| A sparse hole                                | The updater receives `undefined`, then the hole is filled.                                                 |
| `updater` is not a function                  | `TypeError`, before the options are checked.                                                               |
| `prototypeKeys: "throw"` on a dangerous path | The updater runs, then `RangeError` is raised. The input is unchanged and `Object.prototype` is unchanged. |
| A dot path such as `[1]`                     | `undefined`. The updater is not called. Use the index `1`.                                                 |
