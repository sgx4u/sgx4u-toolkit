# `getObjectSize`

Counts own enumerable keys.

## Import

```ts
import { getObjectSize } from "@sgx4u/object";
```

## Signature

```ts
function getObjectSize(object: unknown): number | undefined;
function getObjectSize(
    getObjectSizeArguments: GetObjectSizeArgumentsType,
): number | undefined;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to measure. A non-object returns `undefined`.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When true, add the key counts of nested plain objects and arrays. Each object is counted once, so a cycle does not loop.

### `includeSymbols`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Count symbol keys as well as string keys.

## Examples

```ts
getObjectSize({ a: { b: 1 } });
// 1
```

## Edge cases

Pass an object for a shallow string-key count. Pass `{ object, deep, includeSymbols }` to include nested plain objects and arrays, or symbol keys. Nested nodes are counted once. A non-object returns `undefined`.

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.
