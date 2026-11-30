# `applyObjectPatch`

Applies a structural diff without mutating `object`.

## Import

```ts
import { applyObjectPatch } from "@sgx4u/object";
```

## Signature

```ts
function applyObjectPatch(
    applyObjectPatchArguments: ApplyObjectPatchArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value the patch is applied to. It is not mutated.

### `patch`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A diff produced by `diffObjects`, or any value to validate. A value that is not an `ObjectDiffType` makes the function return `undefined`.

## Examples

```ts
applyObjectPatch({
    object: { id: 1 },
    patch: {
        kind: "object",
        properties: { id: { from: 1, kind: "changed", to: 2 } },
    },
});
// { id: 2 }
```

## Edge cases

`"unchanged"` returns `object`. `"added"` and `"changed"` return the new value. `"removed"` returns `undefined`. An object diff copies the object and applies each property. An array diff rebuilds by original index: removed indexes are omitted, added indexes are inserted, and the other indexes are kept. An invalid patch returns `undefined`. A missing or non-object arguments value returns `undefined`.

An invalid patch returns `undefined`. The `kind` discriminators are checked recursively. A cycle in the patch is invalid.

`"unchanged"` returns the same reference. `"added"` and `"changed"` at the root return the new value. `"removed"` at the root returns `undefined`.

An object diff copies the object, including a null prototype, and then applies each property. Added and changed properties are set. Removed properties are deleted. Nested object and array diffs recurse. Unchanged subtrees keep their references.

An array diff rebuilds by the original index. A removed index is omitted and later items shift up. An added index inserts the new value and, when that index already exists, keeps the original element after it. Other indexes are kept or replaced from their diff.

`undefined` means either the patch removed the root or the patch was invalid.

`{ kind: "unchanged" }`: The same reference.
Root `"removed"`: `undefined`.
Unknown `kind`, bad index, or incomplete field: `undefined`.
Added index on an existing array slot: The new value, then the original element.
A cycle whose other properties changed: The back-edge points at the patched object.
An unchanged array hole: The hole stays a hole.
Removed index: That element is omitted.

## Related

- [`revertObjectPatch`](../revert-object-patch/revert-object-patch.md) Use it when you need to undo that diff.
- [`createJSONPatch`](../create-json-patch/create-json-patch.md) Use it when you need an RFC 6902 patch.
- [`applyJSONPatch`](../apply-json-patch/apply-json-patch.md) Use it when you need to apply an RFC 6902 patch.
