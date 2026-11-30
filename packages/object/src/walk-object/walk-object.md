# `walkObject`

Walks a value depth-first and calls `visitor` for each visited node.

## Import

```ts
import { walkObject } from "@sgx4u/object";
```

## Signature

```ts
function walkObject(walkObjectArguments: WalkObjectArgumentsType): void;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to walk. A primitive is visited once.

### `visitor`

- **Type:** `WalkObjectVisitorType`
- **Required:** yes
- **Default:**
- **Meaning:** Called for each visited value.

### `leafOnly`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Visit only values that have no children this walk would enter. An array is a leaf when `includeArrays` is false. `maxDepth` does not turn a value with children into a leaf.

### `includeArrays`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Walk array elements. When false, the array itself can still be visited.

### `maxDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `Infinity`
- **Meaning:** The deepest level to visit. The root is level 0. `0` visits only the root. A negative number visits nothing.

## Examples

```ts
walkObject({
    object: { user: { id: 1 } },
    visitor: ({ path, value }) => {
        path;
        // ["user", "id"] when value is 1
        value;
    },
});

walkObject({
    includeArrays: false,
    object: { items: [1, 2] },
    visitor: ({ value }) => {
        value;
        // the object, then the array
    },
});
```

## Edge cases

Plain objects, arrays, class instances, maps, sets, and error causes are walked through `forEachChild`. A cycle is not visited again. `skip` stops the children of the current node. The input is not mutated. A missing or non-object arguments value raises `TypeError`.

The root is level 0. Children come from `forEachChild`: array elements, own enumerable string keys, map entries, set values, and an error `cause`. A primitive, `null`, or function is still visited once.

`leafOnly` visits a value only when that walk would enter no children. An array is a leaf when `includeArrays` is false. `maxDepth` does not turn a parent into a leaf. `maxDepth: 0` visits only the root. A negative `maxDepth` visits nothing.

A value that points at an ancestor is skipped. A shared reference that is not an ancestor is visited again.

Primitive, `null`, or function root: Visited once with `path: []`.
`skip()` on a node: Its children are not visited.
Value that points at an ancestor: Not visited again.
`includeArrays: false`: The array is visited; its elements are not.
`leafOnly: true`: Only values with no children to enter.
`maxDepth: 0`: Only the root, unless `leafOnly` hides a non-leaf root.
`visitor` is not a function: `TypeError`.

Throws `TypeError` when `visitor` is not a function.

## Related

- [`findKey`](../find-key/find-key.md) Use it when you want the first matching key.
- [`findLastKey`](../find-last-key/find-last-key.md) Use it when you want the last matching key.
- [`findPath`](../find-path/find-path.md) Use it when you want the path of the first match.
