# `revertObjectPatch`

Undoes a structural diff without mutating `object`.

## Import

```ts
import { revertObjectPatch } from "@sgx4u/object";
```

## Signature

```ts
function revertObjectPatch(
    revertObjectPatchArguments: RevertObjectPatchArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value the inverse patch is applied to. It is not mutated.

### `patch`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A diff produced by `diffObjects`, or any value to validate. A value that is not an `ObjectDiffType` makes the function return `undefined`.

## Examples

```ts
revertObjectPatch({
    object: { id: 2 },
    patch: {
        kind: "object",
        properties: { id: { from: 1, kind: "changed", to: 2 } },
    },
});
// { id: 1 }
```

## Edge cases

Added becomes removed, removed becomes added, and changed swaps `from` with `to`. Nested object and array diffs are inverted the same way, then applied. An invalid patch returns `undefined`. A missing or non-object arguments value returns `undefined`.

The patch is inverted, then applied. Added becomes removed, removed becomes added, and changed swaps `from` with `to`. Nested object and array diffs are inverted the same way. An invalid patch returns `undefined`.

`revertObjectPatch({ object: second, patch: diffObjects({ first, second }) })` deep-equals `first` for the same nested objects and index-aligned arrays that `applyObjectPatch` round-trips.

Invalid patch: `undefined`.
Inverse removes the root: `undefined`.
Nested object or array diff: Each nested diff is inverted.

## Related

- [`createJSONPatch`](../create-json-patch/create-json-patch.md) Use it when you need an RFC 6902 patch.
- [`applyJSONPatch`](../apply-json-patch/apply-json-patch.md) Use it when you need to apply an RFC 6902 patch.
- [`createJSONMergePatch`](../create-json-merge-patch/create-json-merge-patch.md) Use it when you need an RFC 7396 merge patch.
