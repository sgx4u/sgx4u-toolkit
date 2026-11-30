# `diffObjects`

Builds a structural diff from `first` to `second`.

## Import

```ts
import { diffObjects } from "@sgx4u/object";
```

## Signature

```ts
function diffObjects(
    diffObjectsArguments: DiffObjectsArgumentsType,
): ObjectDiffType;
```

## Parameters

### `first`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The starting value.

### `second`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to compare against `first`.

### `includeSymbols`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Compare enumerable symbol keys. When symbols differ, the object is reported as `"changed"` because a property diff can only name string keys.

## Examples

```ts
diffObjects({ first: { id: 1 }, second: { id: 2 } });
// { kind: "object", properties: { id: { kind: "changed", from: 1, to: 2 } } }

diffObjects({ first: [1, 2, 3], second: [1, 9, 3, 4] });
// index 1 changed, index 3 added
```

## Edge cases

Equal values, compared with `valuesAreEqual`, are `"unchanged"`. Plain objects report added, removed, and nested keys. Arrays are compared by index: the longer tail is added and the shorter tail is removed. A change of kind, such as object to array or object to primitive, is `"changed"`. The inputs are not mutated. The result is always an `ObjectDiffType`. A missing or non-object arguments value is read as a missing `first` and `second`.

Equal values, compared with `valuesAreEqual`, are `{ kind: "unchanged" }`. `NaN` equals `NaN`.

Plain objects produce `{ kind: "object", properties }` and omit unchanged keys. A key only on the left is `"removed"`. A key only on the right is `"added"`. A key on both sides is diffed again.

Arrays are compared by index. A longer right-hand tail is `"added"`. A longer left-hand tail is `"removed"`. Only indexes that differ are listed.

An object compared with an array, or either compared with a primitive, is `{ kind: "changed", from, to }`. Two different primitives use that same kind.

Symbol keys are ignored unless `includeSymbols` is true. A symbol difference is reported as `"changed"` for the whole object, because property diffs can only name string keys. A cycle stops instead of looping; the back edge is treated as unchanged.

Deep-equal values: `{ kind: "unchanged" }`.
Shorter right-hand array: `"removed"` items for the tail.
Longer right-hand array: `"added"` items for the tail.
Object versus array: `{ kind: "changed", from, to }`.
Symbol keys, `includeSymbols: false`: Ignored.
Cycle: The back edge does not recurse.

## Related

- [`applyObjectPatch`](../apply-object-patch/apply-object-patch.md) Use it when you need to apply that diff.
- [`revertObjectPatch`](../revert-object-patch/revert-object-patch.md) Use it when you need to undo that diff.
- [`createJSONPatch`](../create-json-patch/create-json-patch.md) Use it when you need an RFC 6902 patch.
