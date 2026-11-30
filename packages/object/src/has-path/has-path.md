# `hasPath`

Reports whether `path` can be read from `object`.

## Import

```ts
import { hasPath } from "@sgx4u/object";
```

## Signature

```ts
function hasPath(hasPathArguments: HasPathArgumentsType): boolean;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to inspect. Any value is accepted.

### `path`

- **Type:** `ObjectPathType`
- **Required:** yes
- **Default:**
- **Meaning:** The path to test. An illegal path returns `false`.

### `inherited`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Count inherited properties for ordinary keys. A value that is present and is not a boolean returns `false`.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How a string `path` is parsed. An unknown value returns `false`.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used by a dot path. An empty string returns `false`.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How dangerous keys are read. `"throw"` is read as `"skip"`. An unknown value returns `false`.

## Examples

```ts
hasPath({ object: { id: 1 }, path: "id" });
// true
```

## Edge cases

Own properties are required unless `inherited` is true. A sparse array hole is missing. An empty path is present, because it addresses the value itself, including `null` and primitives. An illegal path is missing. Dangerous keys are missing unless `prototypeKeys` is `"keep"`. An unknown `pathStyle`, `prototypeKeys`, or `inherited`, or an empty `pathDelimiter`, returns `false` rather than throw. `"throw"` does not raise; it is read as `"skip"`. The input is not mutated. A missing or non-object arguments value returns `false`.

An empty path: `true`, including for `null` and primitives. The empty path addresses the value itself.
A sparse hole, with or without `inherited: true`: `false`.
`toString` on a plain object: `false` unless `inherited` is true.
An own `__proto__` from `JSON.parse`: `false` by default. `true` when `prototypeKeys` is `"keep"`.
`prototypeKeys: "throw"`: `false` for a dangerous path. It does not throw.
A dot path such as `[0]`: `true` when that index exists. `[0]`, `0`, and `"0"` name the same slot.

## Related

- [`applyPathUpdates`](../apply-path-updates/apply-path-updates.md) Use it when you have several writes.
- [`getPath`](../get-path/get-path.md) Use it when you need the value at one path.
- [`getPaths`](../get-paths/get-paths.md) Use it when you need one value per path.
