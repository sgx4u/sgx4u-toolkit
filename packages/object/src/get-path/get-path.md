# `getPath`

Reads the value at `path`. An empty path returns `object` itself. A missing path, a sparse array hole, and an illegal path return `defaultValue`, or `undefined` when that argument is omitted. A present value of `undefined` does not select the default. The input is not mutated.

A literal path on a typed object is typed as `PathValueType` united with the default. A wide string resolves to `unknown`. A bracket string such as `"a[0].b"` stays wide because `PathValueType` matches a dot before a bracket.

## Import

```ts
import { getPath } from "@sgx4u/object";
```

## Signature

```ts
function getPath<
    ObjectType,
    const Path extends ObjectPathType,
    const DefaultValue = undefined,
>(
    getPathArguments: GetPathArgumentsType<ObjectType, Path, DefaultValue>,
): GetPathResultType<ObjectType, Path, DefaultValue>;
```

## Options

### `object`

- **Type:** `unknown`
- **Default:**
- **Meaning:** Value to read. An empty path returns it, including `null` and primitives.

### `path`

- **Type:** `ObjectPathType`
- **Default:**
- **Meaning:** Dot path, JSON Pointer, number, or segment array.

### `defaultValue`

- **Type:** `unknown`
- **Default:** `undefined`
- **Meaning:** Used when the path is missing or illegal.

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
- **Meaning:** How dangerous keys are read. `"throw"` is read as `"skip"` and does not raise. An unknown value raises `RangeError`.

## Example

```ts
getPath({ object: { id: 1 }, path: "id", defaultValue: 0 });
// 1
```

## Edge cases

| Case                                  | Result                                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `path` is `""`                        | The object itself, even when it is `null` or a primitive.                                                     |
| A property whose value is `undefined` | `undefined`, not `defaultValue`.                                                                              |
| A sparse hole                         | `defaultValue`.                                                                                               |
| `prototypeKeys: "keep"`               | An own dangerous data property can be read. An inherited one cannot.                                          |
| `prototypeKeys: "throw"`              | Does not throw. The key is skipped.                                                                           |
| A path such as `__proto__.polluted`   | Missing under the default policy. `Object.prototype` is unchanged.                                            |
| A dot path such as `a[0].b`           | Illegal with the current reader, so the default is returned. Use `a.0.b`, a segment array, or a JSON Pointer. |
