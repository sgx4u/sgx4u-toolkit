# `applyJSONMergePatch`

Applies an RFC 7396 JSON Merge Patch without mutating `object`.

## Import

```ts
import { applyJSONMergePatch } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function applyJSONMergePatch(
    applyJSONMergePatchArguments: ApplyJSONMergePatchArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The document to copy and edit. It is not mutated.

### `patch`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** An RFC 7396 merge patch. A plain object merges by key. Any other value replaces `object`.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How `__proto__`, `prototype`, and `constructor` keys are written. `"skip"` drops the key and does not walk `Object.prototype`.

## Examples

```ts
applyJSONMergePatch({
    object: { a: 1, b: 2 },
    patch: { b: null, c: 3 },
});
// { a: 1, c: 3 }

applyJSONMergePatch({
    object: { a: { b: 1, keep: true } },
    patch: { a: { b: 3 } },
});
// { a: { b: 3, keep: true } }

applyJSONMergePatch({ object: { a: 1 }, patch: [1, 2] });
// [1, 2]
applyJSONMergePatch({ object: [1], patch: { a: 1 } });
// { a: 1 }
```

## Edge cases

A patch that is not a plain object replaces the document with a clone of the patch. A plain-object patch clones the target, or starts from `{}` when the target is not a plain object. `null` removes a key. A plain-object value merges into that key. Any other value is stored as a clone. Dangerous keys follow `prototypeKeys`. `"skip"` does not write them and does not change `Object.prototype`. The inputs are not mutated.

A patch that is not a plain object replaces the document with a clone of the patch. `null`, arrays, numbers, and strings replace. A `Date` is copied. A class instance other than `Date` is shared.

A plain-object patch clones a plain-object target. Any other target is treated as `{}` before the keys are applied:

`null` removes the key. A plain object merges into that key. Any other value is stored as a clone.

`__proto__`, `prototype`, and `constructor` follow `prototypeKeys`. `"skip"` does not write them and does not set `({}).polluted`. `"throw"` raises `RangeError`. `"keep"` writes an own data property.

`null`: `null`.
an array: a clone of the array.
`{ __proto__: { polluted: true } }` from `JSON.parse`: the key is skipped; `({}).polluted` stays unset.
`prototypeKeys: "throw"` and a dangerous key: throws `RangeError`; the input is unchanged.
`applyJSONMergePatchArguments` is not a plain object: throws `TypeError`.

Throws `TypeError` when `applyJSONMergePatchArguments` is not a plain object. Throws `RangeError` when `prototypeKeys` is unknown, or when it is `"throw"` and the patch uses a dangerous key.

## Related

- [`diffObjects`](../diff-objects/diff-objects.md) Use it when you need a structural diff.
- [`applyObjectPatch`](../apply-object-patch/apply-object-patch.md) Use it when you need to apply that diff.
- [`revertObjectPatch`](../revert-object-patch/revert-object-patch.md) Use it when you need to undo that diff.
