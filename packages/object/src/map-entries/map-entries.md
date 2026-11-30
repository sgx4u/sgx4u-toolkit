# `mapEntries`

Copies a plain object with entries replaced by `mapper`.

## Import

```ts
import { mapEntries, mapSkip } from "@sgx4u/object";
```

## Signature

```ts
function mapEntries(
    mapEntriesArguments: MapEntriesArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary whose entries are replaced. `null`, primitives, and arrays return `undefined`.

### `mapper`

- **Type:** `EntryMapperType`
- **Required:** yes
- **Default:**
- **Meaning:** Builds the new entry. Return `mapSkip` to drop the entry. A dangerous key is skipped. A later duplicate key wins.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When true, also map entries of nested plain objects and of objects inside arrays.

## Examples

```ts
mapEntries({
    object: { a: 1, b: 2 },
    mapper: (key, value) =>
        key === "a" ? mapSkip : [key.toUpperCase(), value],
});
// { B: 2 }
```

## Edge cases

`mapper` is called as `mapper(key, value, object)` and returns `[newKey, newValue]` or `mapSkip`. When `deep` is true, nested plain objects and objects inside arrays are mapped first, and that mapped container is the `value` argument. A repeated reference stays shared. A cycle points at the new object. Returning `mapSkip`, or a dangerous key, drops the entry. When two entries share a key, the later one wins. The input is not mutated. `null`, primitives, and arrays return `undefined`.

A mapper that returns neither a pair nor `mapSkip` throws `TypeError`. A mapper that is not a function throws `TypeError`. A dangerous new key is skipped. When two entries share a key, the later one wins.

`null`, primitives, and arrays return `undefined`. The input is not mutated.

Throws `TypeError` when `mapper` is not a function, or when it returns neither a pair nor `mapSkip`.

## Related

- [`renameKeys`](../rename-keys/rename-keys.md) Use it when the new names are a fixed map.
- [`convertKeys`](../convert-keys/convert-keys.md) Use it when the new names come from a case conversion.
- [`mapKeys`](../map-keys/map-keys.md) Use it when only keys change.
