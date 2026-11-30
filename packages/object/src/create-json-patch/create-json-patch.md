# `createJSONPatch`

Builds an RFC 6902 patch that turns `first` into `second`.

## Import

```ts
import { createJSONPatch } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function createJSONPatch(
    createJSONPatchArguments: CreateJSONPatchArgumentsType,
): JSONPatchOperationType[];
```

## Parameters

### `first`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The document before the change.

### `second`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The document after the change.

## Examples

```ts
createJSONPatch({ first: { a: 1 }, second: { a: 2, b: 3 } });
// [
//   { op: "replace", path: "/a", value: 2 },
//   { op: "add", path: "/b", value: 3 },
// ]

createJSONPatch({ first: { a: 1 }, second: { a: 1 } });
// []

createJSONPatch({ first: { a: 1 }, second: [1] });
// [{ op: "replace", path: "", value: [1] }]
```

## Edge cases

Equal values return `[]`. Arrays are compared by index: shared indexes are patched in place, extra indexes are removed from the end, and new indexes are added at the end. Objects are compared by key. Nested arrays and plain objects are patched inside their path. Any other difference is a `"replace"`. `"move"` and `"copy"` are never emitted. `applyJSONPatch` still accepts `"move"`. A cycle that is not equal to the other value becomes one `"replace"` at `""`, because a pointer walk cannot name the cycle. The patch stores clones of the inserted values.

Arrays are compared by index. Shared indexes are patched in place. Extra indexes on `first` are removed from the end, so earlier indexes stay valid. New indexes are added after those removes. This is not a move and not a longest-common-subsequence diff: `["a", "b"]` to `["b", "a"]` is two replacements.

Plain objects are compared by own enumerable key. Key order does not matter. Nested arrays and plain objects are patched at their pointer. Any other difference is `"replace"`. When the roots differ in kind, the patch is one `"replace"` at `""`.

`NaN` equals `NaN`. `+0` equals `-0`. Dates compare by time value. A cycle that is not equal to the other value becomes one `"replace"` at `""`, because a pointer cannot name the loop. Inserted values are cloned.

equal objects with different key order: `[]`.
`["a", "b"]` to `["b"]`: replace `/0`, then remove `/1`.
a key `a/b`: the pointer token is `a~1b`.
two equal cycles: `[]`.
two unequal cycles: one `"replace"` at `""`.
`createJSONPatchArguments` is not a plain object: throws `TypeError`.

Throws `TypeError` when `createJSONPatchArguments` is not a plain object.

## Related

- [`applyJSONPatch`](../apply-json-patch/apply-json-patch.md) Use it when you need to apply an RFC 6902 patch.
- [`createJSONMergePatch`](../create-json-merge-patch/create-json-merge-patch.md) Use it when you need an RFC 7396 merge patch.
- [`applyJSONMergePatch`](../apply-json-merge-patch/apply-json-merge-patch.md) Use it when you need to apply an RFC 7396 merge patch.
