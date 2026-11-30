# `fromObjectEntries`

Builds an object from entries.

## Import

```ts
import { fromObjectEntries } from "@sgx4u/object";
```

## Signature

```ts
function fromObjectEntries(
    entries: Iterable<readonly [PropertyKey, unknown]>,
): Record<string, unknown> | undefined;
```

## Parameters

### `entries`

- **Type:** `Iterable<readonly [PropertyKey, unknown]>,`
- **Required:** yes
- **Default:**
- **Meaning:** Dangerous keys are skipped, so a `__proto__` entry cannot change `Object.prototype`. A value that is not iterable returns `undefined`. Number keys are stored as strings, matching `Object.fromEntries`.

## Examples

```ts
fromObjectEntries([["id", 1]]);
// { id: 1 }
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.
