# `findPath`

Returns the formatted path of the first depth-first match.

## Import

```ts
import { findPath } from "@sgx4u/object";
```

## Signature

```ts
function findPath(findPathArguments: FindPathArgumentsType): string | undefined;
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

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How the returned path is formatted.

### `pathDelimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `"."`
- **Meaning:** Separator used when `pathStyle` is `"dot"`.

## Examples

```ts
findPath({
    object: { items: [{ id: 1 }] },
    predicate: (value) => value === 1,
});
// "items[0].id"

findPath({
    object: { user: { id: 1 } },
    pathStyle: "json-pointer",
    predicate: (value) => value === 1,
});
// "/user/id"
```

## Edge cases

The root is tested first. Plain objects and arrays are walked. Other objects are tested and not entered. A cycle is not entered again. The empty path is `""`. The input is not mutated. A missing or non-object arguments value raises `TypeError`.

The root is tested first. Plain objects and arrays are entered. Other objects are tested and not entered. A cycle is not entered again. The empty path formats as `""`.

`pathStyle` defaults to `"dot"` (`a.b[0].c`). `"json-pointer"` uses RFC 6901 (`/a/b/0`). `pathDelimiter` defaults to `"."`.

Root matches: `""`.
No match: `undefined`.
Class instance property: The instance is tested; its fields are not walked.
Cycle: The walk stops at the ancestor.
Invalid `pathStyle` or empty `pathDelimiter`: `RangeError`.
`predicate` is not a function: `TypeError`.

Throws `TypeError` when `predicate` is not a function. Throws `RangeError` when `pathStyle` or `pathDelimiter` is invalid.

## Related

- [`findValue`](../find-value/find-value.md) Use it when you want the matching value.
- [`walkObject`](../walk-object/walk-object.md) Use it when you want to visit every node.
- [`findKey`](../find-key/find-key.md) Use it when you want the first matching key.
