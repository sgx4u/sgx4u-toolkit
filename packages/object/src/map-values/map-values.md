# `mapValues`

Copies a plain object with values replaced by `mapper`.

## Import

```ts
import { mapValues } from "@sgx4u/object";
```

## Signature

```ts
function mapValues(
    mapValuesArguments: MapValuesArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary whose values are replaced. `null`, primitives, and arrays return `undefined`.

### `mapper`

- **Type:** `ValueMapperType`
- **Required:** yes
- **Default:**
- **Meaning:** Builds the new value.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When true, also map values of nested plain objects and of objects inside arrays.

## Examples

```ts
mapValues({
    object: { a: 1, b: { c: 2 } },
    mapper: (value) => (typeof value === "number" ? value * 2 : value),
    deep: true,
});
// { a: 2, b: { c: 4 } }
```

## Edge cases

`mapper` is called as `mapper(value, key, object)`. When `deep` is true, nested plain objects and objects inside arrays are mapped before the parent mapper sees them. A repeated reference stays shared, and a cycle points at the new object. Dangerous keys on the source are skipped. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`mapper` throws `TypeError` when it is not a function. `null`, primitives, and arrays return `undefined`. The input is not mutated. Dangerous source keys are skipped. A cycle points at the new object.

Throws `TypeError` when `mapper` is not a function.

## Related

- [`mapEntries`](../map-entries/map-entries.md) Use it when keys and values change together.
- [`renameKeys`](../rename-keys/rename-keys.md) Use it when the new names are a fixed map.
- [`convertKeys`](../convert-keys/convert-keys.md) Use it when the new names come from a case conversion.
