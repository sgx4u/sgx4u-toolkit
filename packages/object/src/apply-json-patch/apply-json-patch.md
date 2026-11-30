# `applyJSONPatch`

Applies an RFC 6902 JSON Patch without mutating `object`.

## Import

```ts
import { applyJSONPatch } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function applyJSONPatch(
    applyJSONPatchArguments: ApplyJSONPatchArgumentsType,
): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The document to copy and edit. It is not mutated.

### `patch`

- **Type:** `readonly JSONPatchOperationType[]`
- **Required:** yes
- **Default:**
- **Meaning:** RFC 6902 operations, applied from first to last.

### `strict`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When `true`, a missing target for `"remove"`, `"replace"`, `"move"`, `"copy"`, or `"add"` fails the whole patch. When `false`, that operation is skipped. A failed `"test"` always fails the patch.

### `prototypeKeys`

- **Type:** `PrototypeKeysType`
- **Required:** no
- **Default:** `"skip"`
- **Meaning:** How `__proto__`, `prototype`, and `constructor` segments are written. `"skip"` drops the segment and does not walk `Object.prototype`.

## Examples

```ts
applyJSONPatch({
    object: { a: 1 },
    patch: [{ op: "add", path: "/b", value: 2 }],
});
// { a: 1, b: 2 }

applyJSONPatch({
    object: [1, 2],
    patch: [{ op: "add", path: "/1", value: 9 }],
});
// [1, 9, 2]

applyJSONPatch({
    object: { a: 1 },
    patch: [{ op: "test", path: "/a", value: 0 }],
});
// undefined
```

## Edge cases

Operations are checked before any edit, so a malformed operation throws `RangeError` even when an earlier operation would have succeeded. A failed `"test"`, or a missing target while `strict` is `true`, returns `undefined` and discards the copy. `strict: false` skips a missing target for `"add"`, `"remove"`, `"replace"`, `"move"`, and `"copy"` and continues. `"add"` on `""` replaces the document. An array token `"-"` appends. An array index `"add"` inserts and shifts later items. `"replace"` overwrites an existing element. `"move"` is a `"remove"` of `from` followed by an `"add"` at `path`, so indexes are read after the removal. Moving a location into its own child returns `undefined`. Dangerous segments use `prototypeKeys`. `"skip"` leaves the document unchanged for that operation and does not read or write `Object.prototype`. Inserted values are cloned. `undefined` means the patch failed. A successful result of `undefined` is not distinguished from failure.

`"add"` on `""` replaces the document. On an array, `"-"` appends and an index inserts, shifting later items. An index greater than `length` fails. On an object, the member is added or overwritten. `"remove"` deletes an object member. An array index is spliced out. Removing `""` fails. `"replace"` overwrites an existing value, including `""`. It does not insert an array element. `"move"` removes `from`, then adds that value at `path`. Indexes in `path` are read after the removal. `from` must not be a proper prefix of `path`. That move returns `undefined` even when `strict` is `false`. `"copy"` adds a clone of `from` at `path`. The source stays. `"test"` compares the value with JSON equality: key order does not matter, array order does, `NaN` equals `NaN`. A missing path fails even when `strict` is `false`.


`strict: false` skips a missing target for `"add"`, `"remove"`, `"replace"`, `"move"`, and `"copy"`, then continues. It does not skip a failed test or a move into a child.

`__proto__`, `prototype`, and `constructor` follow `prototypeKeys`. `"skip"` does not read or write them and does not walk `Object.prototype`, so a pointer such as `/__proto__/polluted` cannot set `({}).polluted`. `"throw"` raises `RangeError`. `"keep"` writes an own data property with `Object.defineProperty`.

Unchanged nested values keep their references. Values taken from the patch are cloned. A class instance other than `Date` is shared. A `Date` is copied.

malformed `op`, missing `path`, missing `value`, or missing `from`, for either value of `strict`: throws `RangeError` before any edit.
`"remove"` of a missing path: `true`: `undefined`.
`"remove"` of a missing path: `false`: the operation is skipped.
`"test"` of a missing path: `false`: `undefined`.
`"move"` from `/a` to `/a/b`: `false`: `undefined`.
`"add"` with path `/__proto__/polluted`, for either value of `strict`: does not set `({}).polluted`.
empty `patch`, for either value of `strict`: the same `object` reference.
`applyJSONPatchArguments` is not a plain object, for either value of `strict`: throws `TypeError`.

Throws `TypeError` when `applyJSONPatchArguments` is not a plain object. Throws `RangeError` when the patch is malformed, `strict` is not a boolean, or `prototypeKeys` is unknown. Throws `RangeError` when `prototypeKeys` is `"throw"` and a segment is dangerous.

## Related

- [`createJSONMergePatch`](../create-json-merge-patch/create-json-merge-patch.md) Use it when you need an RFC 7396 merge patch.
- [`applyJSONMergePatch`](../apply-json-merge-patch/apply-json-merge-patch.md) Use it when you need to apply an RFC 7396 merge patch.
- [`diffObjects`](../diff-objects/diff-objects.md) Use it when you need a structural diff.
