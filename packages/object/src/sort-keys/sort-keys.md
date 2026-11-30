# `sortKeys`

Copies a plain object with its keys in sorted order.

## Import

```ts
import { sortKeys } from "@sgx4u/object";
```

## Signature

```ts
function sortKeys(sortKeysArguments: SortKeysArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The plain object or array to copy. `null` and primitives return `undefined`. Arrays keep element order.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When true, also sort keys of nested plain objects and of objects inside arrays.

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** The runtime locale.
- **Meaning:** Locales passed to `localeCompare` when `compare` is omitted. A string or a readonly list of locale names.

### `numeric`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Passed to `localeCompare` as `{ numeric }` when `compare` is omitted. Numeric order puts `"a2"` before `"a10"`.

### `order`

- **Type:** `SortOrderType`
- **Required:** no
- **Default:** `"ascending"`
- **Meaning:** Whether sorted keys run from low to high.

### `compare`

- **Type:** `KeyCompareType`
- **Required:** no
- **Default:** omitted. Keys are ordered with `localeCompare`.
- **Meaning:** Replaces the default `localeCompare` ordering.

## Examples

```ts
Object.keys(sortKeys({ object: { a10: 1, a2: 2, a1: 3 } }) as object);
// ["a1", "a2", "a10"]

sortKeys({
    object: [{ b: 1, a: 2 }],
});
// [{ a: 2, b: 1 }]
```

## Edge cases

The default order is `localeCompare` with `{ numeric: true }`, so `"a2"` comes before `"a10"`. Pass `locale` as a string or a list of locale names. `order: "descending"` swaps the compare arguments. A custom `compare` replaces that default. Arrays keep their element order; when `deep` is true, plain objects inside them are sorted. A repeated reference stays shared, and a cycle points at the new container. Dangerous keys are skipped. The input is not mutated. `null` and primitives return `undefined`.

`compare` throws `TypeError` when the property is present and is not a function. An unknown `order` throws `RangeError`. A `locale` that is not a string or a list of strings throws `RangeError`.

`null` and primitives return `undefined`. The input is not mutated. A null-prototype object stays null-prototype. Dangerous keys are skipped. A cycle points at the new container.

Throws `TypeError` when `compare` is present and is not a function. Throws `RangeError` when `order` or `locale` is invalid.
