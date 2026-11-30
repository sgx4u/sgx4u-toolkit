# `removeEmptyValues`

Copies a plain object or array without the selected empty values.

## Import

```ts
import { removeEmptyValues } from "@sgx4u/object";
```

## Signature

```ts
function removeEmptyValues(
    removeEmptyValuesArguments: RemoveEmptyValuesArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The plain object or array to clean. `null` and primitives return `undefined`.

### `emptyValues`

- **Type:** `readonly EmptyValueType[]`
- **Required:** no
- **Default:** `["undefined"]`
- **Meaning:** Which values count as empty. `nan` matches `Number.NaN` only. `0`, `false`, and other numbers stay.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When true, clean nested plain objects and arrays before deciding whether the parent entry is empty.

## Examples

```ts
removeEmptyValues({ object: { id: 1, name: undefined, count: 0 } });
// { id: 1, count: 0 }

removeEmptyValues({
    object: { a: Number.NaN, b: 0 },
    emptyValues: ["nan"],
});
// { b: 0 }

removeEmptyValues({ object: { a: [1, undefined, 2] } });
// { a: [1, 2] }
```

## Edge cases

Children are cleaned first when `deep` is true. A nested object or array is dropped only when it is empty after that cleaning and `emptyObject` or `emptyArray` is listed. Empty array elements are removed and later elements shift. `nan` matches `Number.NaN` and does not match `0` or any other number. Dangerous keys are skipped. A repeated reference stays shared, and a cycle points at the new container. The input is not mutated. `null` and primitives return `undefined`.

An unknown name throws `RangeError`. `null` and primitives return `undefined`. The input is not mutated. Dangerous keys are skipped. A cycle points at the new container.

Throws `RangeError` when `emptyValues` is not an array of known names.

## Related

- [`maskValues`](../mask-values/mask-values.md) Use it when selected paths are replaced and the rest stays.
- [`sanitizeObject`](../sanitize-object/sanitize-object.md) Use it when dangerous keys are removed.
