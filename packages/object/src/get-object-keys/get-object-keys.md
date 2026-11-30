# `getObjectKeys`

Lists the keys of an object.

## Import

```ts
import { getObjectKeys } from "@sgx4u/object";
```

## Signature

```ts
function getObjectKeys<Source extends object>(
    object: Source,
): ObjectKeysType<Source>;
function getObjectKeys(
    getObjectKeysArguments: ObjectKeyListArgumentsType,
): PropertyKey[] | undefined;
function getObjectKeys(object: unknown): string[] | undefined;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value whose keys are listed. A non-object returns `undefined`.

### `includeSymbols`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Include symbol keys.

### `includeNonEnumerable`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Include non-enumerable string keys. Symbol keys are included only when `includeSymbols` is also true; non-enumerable symbols are included when both flags are true.

## Examples

```ts
getObjectKeys({ id: 1 });
// ["id"]
```

## Edge cases

Pass an object to list its own enumerable string keys. Pass `{ object, includeSymbols, includeNonEnumerable }` to change the filter. An options object is recognized when its own string keys are a subset of those three names and it owns `object`. `null` and primitives return `undefined`. The input is not mutated.

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`hasOwnKey`](../has-own-key/has-own-key.md) Use it when only an own property counts.
- [`hasKey`](../has-key/has-key.md) Use it when an inherited property can count.
- [`hasPath`](../has-path/has-path.md) Use it when the question is about a nested path.
