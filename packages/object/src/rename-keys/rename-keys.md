# `renameKeys`

Copies a plain object, renaming keys listed in `mapping`.

## Import

```ts
import { renameKeys } from "@sgx4u/object";
```

## Signature

```ts
function renameKeys(
    renameKeysArguments: RenameKeysArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary to rename. `null`, primitives, and arrays return `undefined`. A plain object that contains arrays of objects is valid.

### `mapping`

- **Type:** `RenameMappingType`
- **Required:** yes
- **Default:**
- **Meaning:** Keys to rename. Keys that are absent keep their names.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When true, also rename nested plain objects and objects inside arrays.

## Examples

```ts
renameKeys({
    object: { items: [{ first_name: "Ada" }] },
    mapping: { first_name: "firstName", items: "list" },
    deep: true,
});
// { list: [{ firstName: "Ada" }] }
```

## Edge cases

Keys that are not listed are copied. The same mapping is used at every level when `deep` is true, including objects inside arrays. A repeated reference stays shared, and a cycle points at the new object. When two keys land on the same name, the later value wins. A dangerous target name is skipped. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`mapping` throws `TypeError` when it is not a plain object. A mapping value that is not a string, number, or symbol is ignored. The input is not mutated. `null` and primitives return `undefined`.

Throws `TypeError` when `mapping` is not a plain object.

## Related

- [`convertKeys`](../convert-keys/convert-keys.md) Use it when the new names come from a case conversion.
- [`mapKeys`](../map-keys/map-keys.md) Use it when only keys change.
- [`mapValues`](../map-values/map-values.md) Use it when only values change.
