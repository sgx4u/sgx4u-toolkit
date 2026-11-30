# `createJSONMergePatch`

Builds an RFC 7396 JSON Merge Patch from `first` to `second`.

## Import

```ts
import { createJSONMergePatch } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function createJSONMergePatch(
    createJSONMergePatchArguments: CreateJSONMergePatchArgumentsType,
): JSONValueType | undefined;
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
createJSONMergePatch({
    first: { a: "b", b: "c" },
    second: { a: "b", d: "e" },
});
// { b: null, d: "e" }

createJSONMergePatch({
    first: { a: { b: 1, c: 2 } },
    second: { a: { b: 1 } },
});
// { a: { c: null } }

createJSONMergePatch({ first: { a: [1, 2] }, second: { a: [1] } });
// { a: [1] }

createJSONMergePatch({ first: { a: 1 }, second: null });
// null
createJSONMergePatch({ first: 1, second: undefined });
// undefined
```

## Edge cases

When both values are plain objects, the result is an object. Keys only in `first` become `null`. Keys only in `second` are copied. Keys in both whose values are both plain objects are compared again. Any other changed value is the second value. Unchanged keys are omitted. An empty object means nothing changed. When they are not both plain objects, the result is `second` when `second` is JSON, and `undefined` otherwise. Arrays are not merged; the second array replaces the first. `null` in a document is a JSON value. `null` inside the patch this function returns still means "remove" when it is applied, which is the RFC 7396 limit: a merge patch cannot store a JSON `null`. A change that would have to copy a non-JSON value returns `undefined`. The result is a clone.

When both values are plain objects, the result is an object:

A key only in `first` becomes `null`. A key only in `second` is copied. A key in both whose values are both plain objects is compared again. An empty nested patch is omitted. Any other changed value is the second value. Unchanged keys are omitted. Nothing changed returns `{}`.

Arrays are not merged. If the two values are not both plain objects, the result is `second` when `second` is JSON, and `undefined` otherwise.

RFC 7396 uses `null` inside a patch to mean "remove this key". A JSON `null` in `second` is therefore stored as `null`, and applying the patch removes the key instead of setting `null`. A merge patch cannot store a JSON null.

A nested change that would copy `undefined`, a function, a symbol, a bigint, `NaN`, an infinity, a cycle, or a symbol key returns `undefined` for the whole patch. The result is a clone.

`{ a: 1, b: 1 }`: `{ b: 1, a: 1 }`: `{}`.
`{ a: 1 }`: `[1]`: `[1]`.
`1`: `2`: `2`.
`{ a: 1 }`: `{ a: undefined }`: `undefined`.
`{ a: { b: 1 } }`: `{ a: { b: function } }`: `undefined`.
`createJSONMergePatchArguments` is not a plain object: throws `TypeError`.

Throws `TypeError` when `createJSONMergePatchArguments` is not a plain object.

## Related

- [`applyJSONMergePatch`](../apply-json-merge-patch/apply-json-merge-patch.md) Use it when you need to apply an RFC 7396 merge patch.
- [`diffObjects`](../diff-objects/diff-objects.md) Use it when you need a structural diff.
- [`applyObjectPatch`](../apply-object-patch/apply-object-patch.md) Use it when you need to apply that diff.
