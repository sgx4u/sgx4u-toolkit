# `createObject`

Builds a frozen set of the root functions with your defaults bound in. A field on a later call replaces the config for that call. Standalone functions keep their own defaults. Two instances do not share state.

## Import

```ts
import { createObject } from "@sgx4u/object";
```

## Signature

```ts
function createObject(config?: ObjectConfigType): ObjectInstanceType;
```

## Config

### `pathStyle`

- **Default:** `"dot"`

### `pathDelimiter`

- **Default:** `"."`

### `arrayMerge`

- **Default:** `"replace"`

### `prototypeKeys`

- **Default:** `"skip"`

### `circular`

- **Default:** Each function keeps its own default until this is set. `stringifyJSON` ignores `"preserve"`.

### `keyCase`

- **Default:** `"camelCase"`, applied as `convertKeys` `case`

### `includeSymbols`

- **Default:** `false`

### `includeNonEnumerable`

- **Default:** `false`

### `emptyValues`

- **Default:** `["undefined"]`

### `locale`

- **Default:** The runtime locale

### `preserveConsecutiveUppercase`

- **Default:** `false`

### `prototypes`

- **Default:** `"strip"`

### `maxDepth`

- **Default:** `Infinity`

`pathDelimiter` is also the default `delimiter` for `flattenObject`.

## Example

```ts
const object = createObject({ arrayMerge: "concat", prototypeKeys: "throw" });

object.mergeDeep({ objects: [{ tags: ["a"] }, { tags: ["b"] }] });
// { tags: ["a", "b"] }
```

## Edge cases

| Call                                               | Result                                              |
| -------------------------------------------------- | --------------------------------------------------- |
| `createObject()`                                   | Every function uses its built-in default.           |
| `createObject(null)`                               | Throws `TypeError`.                                 |
| `createObject({ pathDelimiter: "" })`              | Throws `RangeError`.                                |
| `createObject({ pathStyle: "dots" })`              | Throws `RangeError`.                                |
| `instance.createObject({ arrayMerge: "replace" })` | A new instance. The original instance is unchanged. |

The returned object is frozen.
