# `getPaths`

Reads one value for each path, in order.

## Import

```ts
import { getPaths } from "@sgx4u/object";
```

## Signature

```ts
function getPaths(
    getPathsArguments: GetPathsArgumentsType,
): unknown[] | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read. A non-object returns `undefined` for the whole call.

### `paths`

- **Type:** `readonly ObjectPathType[]`
- **Required:** yes
- **Default:**
- **Meaning:** Paths to read, in result order. A value that is not an array returns `undefined`.

### `defaultValue`

- **Type:** `unknown`
- **Required:** no
- **Default:** `undefined`
- **Meaning:** Used for a path that is missing, illegal, or a sparse hole. A present value of `undefined` does not select this default.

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
getPaths({ object: { a: 1, b: 2 }, paths: ["a", "c"], defaultValue: 0 });
// [1, 0]
```

## Edge cases

A missing path, an illegal path, and a sparse hole use `defaultValue`, or `undefined` when that argument is omitted. An empty path reads `object`. A present value of `undefined` stays `undefined`. The input is not mutated. Dangerous keys are skipped. The whole call returns `undefined` when `object` is not object-like or `paths` is not an array. One bad path does not reject the other paths. A missing or non-object arguments value returns `undefined`.

An empty path in the list: That slot is `object`.
A sparse hole: `defaultValue`. Neighboring indexes are still read.
An illegal path beside a valid path: The illegal slot is `defaultValue`. The valid slot is the value.
`__proto__.polluted`: `defaultValue`. `Object.prototype` is unchanged.
`paths` is empty: An empty array.
`object` is `null`, or `paths` is a string: `undefined`.

Throws `RangeError` when `pathStyle` is unknown or `pathDelimiter` is empty.

## Related

- [`setPath`](../set-path/set-path.md) Use it when you need to write one path.
- [`unsetPath`](../unset-path/unset-path.md) Use it when you need to delete one path.
- [`updatePath`](../update-path/update-path.md) Use it when the next value is computed from the current one.
