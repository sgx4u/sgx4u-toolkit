# `mapKeys`

Copies a plain object with keys replaced by `mapper`.

## Import

```ts
import { mapKeys } from "@sgx4u/object";
```

## Signature

```ts
function mapKeys(
    mapKeysArguments: MapKeysArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary whose keys are replaced. `null`, primitives, and arrays return `undefined`.

### `mapper`

- **Type:** `KeyMapperType`
- **Required:** yes
- **Default:**
- **Meaning:** Builds the new key. Dangerous results are skipped. A later duplicate wins.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When true, also map keys of nested plain objects and of objects inside arrays.

## Examples

```ts
mapKeys({
    object: { a: 1, b: 2 },
    mapper: (key) => key.toUpperCase(),
});
// { A: 1, B: 2 }
```

## Edge cases

`mapper` is called as `mapper(key, value, object)` with the original value. The stored value is that same value when `deep` is false. When `deep` is true, nested plain objects and objects inside arrays are mapped first, and a repeated reference stays shared. A cycle points at the new object. A mapped key of `"__proto__"`, `"prototype"`, or `"constructor"` is skipped. When two keys map to the same name, the later value wins. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`mapper` throws `TypeError` when it is not a function. `null`, primitives, and arrays return `undefined`. The input is not mutated.

A repeated nested object stays one shared copy. A cycle points at the new object, not at the input.

Throws `TypeError` when `mapper` is not a function.

## Related

- [`mapValues`](../map-values/map-values.md) Use it when only values change.
- [`mapEntries`](../map-entries/map-entries.md) Use it when keys and values change together.
- [`renameKeys`](../rename-keys/rename-keys.md) Use it when the new names are a fixed map.
