# `hasCircularReference`

Reports whether a nested object points back at an ancestor.

## Import

```ts
import { hasCircularReference } from "@sgx4u/object";
```

## Signature

```ts
function hasCircularReference(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Arrays, plain objects, class instances, map entries, and set values are walked. A shared reference that is not an ancestor returns `false`. Primitives return `false`. The function does not throw.

## Examples

```ts
hasCircularReference(1);
// false
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`listCircularPaths`](../list-circular-paths/list-circular-paths.md) Use it when you need the paths of the cycles.
