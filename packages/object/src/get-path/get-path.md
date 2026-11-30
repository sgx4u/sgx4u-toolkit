# `getPath`

Reads the value at `path`.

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

## Parameters

### `object`

- **Type:** `ObjectType`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read. An empty path returns this value.

### `path`

- **Type:** `Path`
- **Required:** yes
- **Default:**
- **Meaning:** A dot path, a JSON Pointer, a number, or an array of segments.

### `defaultValue`

- **Type:** `DefaultValue`
- **Required:** no
- **Default:** `undefined`
- **Meaning:** Returned when the path is missing or illegal. A present value of `undefined` does not select this default.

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
- **Meaning:** How dangerous keys are read. `"throw"` is read as `"skip"` and does not raise. An unknown value raises `RangeError`.

## Examples

```ts
getPath({ object: { id: 1 }, path: "id", defaultValue: 0 });
// 1
```

## Edge cases

An empty path returns `object`. A missing path, a sparse array hole, and an illegal path return `defaultValue`, or `undefined` when that argument is omitted. A present value of `undefined` is returned as `undefined` and does not select the default. The input is not mutated. Dangerous keys are skipped unless `prototypeKeys` is `"keep"`. `"throw"` does not raise while reading; it is treated as `"skip"`. An unknown `pathStyle` or `prototypeKeys`, or an empty `pathDelimiter`, raises `RangeError`. A missing or non-object arguments value returns `undefined`.

`path` is `""`: The object itself, even when it is `null` or a primitive.
A property whose value is `undefined`: `undefined`, not `defaultValue`.
A sparse hole: `defaultValue`.
`prototypeKeys: "keep"`: An own dangerous data property can be read. An inherited one cannot.
`prototypeKeys: "throw"`: Does not throw. The key is skipped.
A path such as `__proto__.polluted`: Missing under the default policy. `Object.prototype` is unchanged.
A dot path such as `a[0].b`: `a[0].b` is the key `a`, index `0`, then the key `b`. `PathValueType` still resolves a bracket path that contains a dot, such as `"a[0].b"`, to `unknown`, because the dot pattern is matched first.

## Related

- [`getPaths`](../get-paths/get-paths.md) Use it when you need one value per path.
- [`setPath`](../set-path/set-path.md) Use it when you need to write one path.
- [`unsetPath`](../unset-path/unset-path.md) Use it when you need to delete one path.
