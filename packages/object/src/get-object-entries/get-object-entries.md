# `getObjectEntries`

Lists `[key, value]` pairs for an object's selected keys.

## Import

```ts
import { getObjectEntries } from "@sgx4u/object";
```

## Signature

```ts
function getObjectEntries<Source extends object>(
    object: Source,
): ObjectEntriesType<Source>;
function getObjectEntries(
    getObjectEntriesArguments: ObjectKeyListArgumentsType,
): Array<[PropertyKey, unknown]> | undefined;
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
getObjectEntries({ id: 1 });
// [["id", 1]]
```

## Edge cases

The argument shape matches `getObjectKeys`. The input is not mutated. A non-object returns `undefined`.

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.
