# `createObject`

Builds a frozen object API with `config` bound in.

## Import

```ts
import { createObject } from "@sgx4u/object";
```

## Signature

```ts
function createObject(config?: ObjectConfigType): ObjectInstanceType;
```

## Parameters

Every field is optional. Omit the argument to keep each function's own default.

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

### `arrayMerge`

- **Type:** `ArrayMergeType`
- **Required:** no
- **Default:** `"replace"`
- **Meaning:** How two arrays combine during a deep merge.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How writers treat `__proto__`, `prototype`, and `constructor`.

### `circular`

- **Type:** `CircularPolicyType`
- **Required:** no
- **Default:** `"preserve"`
- **Meaning:** What a walker does when a nested value points at an ancestor. Bound only when set. Clone and equality otherwise use `"preserve"`, flatten uses `"skip"`, and `stringifyJSON` uses `"throw"`. A config value of `"preserve"` is not passed to `stringifyJSON`.

### `keyCase`

- **Type:** `KeyCaseType`
- **Required:** no
- **Default:** `"camelCase"`
- **Meaning:** The case `convertKeys` writes.

### `includeSymbols`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Include enumerable symbol keys.

### `includeNonEnumerable`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Include non-enumerable string keys.

### `emptyValues`

- **Type:** `readonly EmptyValueType[]`
- **Required:** no
- **Default:** `["undefined"]`
- **Meaning:** Values `removeEmptyValues` drops.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale.
- **Meaning:** Locales passed to `localeCompare` by `sortKeys`.

### `preserveConsecutiveUppercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Keep a run of capitals together while converting case.

### `prototypes`

- **Type:** `PrototypePolicyType`
- **Required:** no
- **Default:** `"strip"`
- **Meaning:** How `cloneDeep` copies a class instance.

### `maxDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `Infinity`
- **Meaning:** The deepest nested level a walker enters. The root is level 0.

## Examples

```ts
const object = createObject({ arrayMerge: "concat", prototypeKeys: "throw" });

object.mergeDeep({ objects: [{ tags: ["a"] }, { tags: ["b"] }] });
// { tags: ["a", "b"] }
```

## Edge cases

Per-call fields replace the config. Fields the config omits keep each function's own default, so `flattenObject` stays on `circular: "skip"` until the config sets `circular`. `stringifyJSON` ignores `circular: "preserve"` because that function only accepts `"throw"`, `"skip"`, and `"replace"`. There is no module-level state. Two instances do not affect each other or the standalone functions.

### `pathStyle`

**Default:** `"dot"`.


### `pathDelimiter`

**Default:** `"."`.


### `arrayMerge`

**Default:** `"replace"`.


### `prototypeKeys`

**Default:** `"skip"`.


### `circular`

**Default:** Each function keeps its own default until this is set. `stringifyJSON` ignores `"preserve"`.


### `keyCase`

**Default:** `"camelCase"`, applied as `convertKeys` `case`.


### `includeSymbols`

**Default:** `false`.


### `includeNonEnumerable`

**Default:** `false`.


### `emptyValues`

**Default:** `["undefined"]`.


### `locale`

**Default:** The runtime locale.


### `preserveConsecutiveUppercase`

**Default:** `false`.


### `prototypes`

**Default:** `"strip"`.


### `maxDepth`

**Default:** `Infinity`.


`pathDelimiter` is also the default `delimiter` for `flattenObject`.

`createObject()`: Every function uses its built-in default.
`createObject(null)`: Throws `TypeError`.
`createObject({ pathDelimiter: "" })`: Throws `RangeError`.
`createObject({ pathStyle: "dots" })`: Throws `RangeError`.
`instance.createObject({ arrayMerge: "replace" })`: A new instance. The original instance is unchanged.

The returned object is frozen.
