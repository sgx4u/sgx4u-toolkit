# `findValue`

Returns the first depth-first value that matches `predicate`.

## Import

```ts
import { findValue } from "@sgx4u/object";
```

## Signature

```ts
function findValue(findValueArguments: FindValueArgumentsType): unknown;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to search. A primitive is visited once.

### `predicate`

- **Type:** `( value: unknown, path: readonly PathSegmentType[], object: unknown, ) => boolean`
- **Required:** yes
- **Default:**
- **Meaning:** Returns true when this node is the match. Called as `predicate(value, path, object)`. `path` is the segment list from the root, and `object` is the value originally passed in.

## Examples

```ts
findValue({
    object: { user: { id: 1 } },
    predicate: (value) => value === 1,
});
// 1
```

## Edge cases

The root is tested first. Plain objects and arrays are walked. Other objects are tested and not entered. A cycle is not entered again. The input is not mutated. A missing or non-object arguments value raises `TypeError`.

The root is tested first. Plain objects and arrays are entered. Other objects are tested and not entered. A cycle is not entered again. A match of `undefined` is returned and the walk stops, so a later sibling is not considered.

Root matches: The root.
Match is `undefined`: `undefined`, and later nodes are not visited.
No match: `undefined`.
`predicate` is not a function: `TypeError`.

Throws `TypeError` when `predicate` is not a function.

## Related

- [`walkObject`](../walk-object/walk-object.md) Use it when you want to visit every node.
- [`findKey`](../find-key/find-key.md) Use it when you want the first matching key.
- [`findLastKey`](../find-last-key/find-last-key.md) Use it when you want the last matching key.
