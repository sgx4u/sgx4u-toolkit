# `findLastKey`

Returns the last own enumerable string key that matches `predicate`.

## Import

```ts
import { findLastKey } from "@sgx4u/object";
```

## Signature

```ts
function findLastKey(
    findLastKeyArguments: FindLastKeyArgumentsType,
): string | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to search. A value that is not a plain object returns `undefined`.

### `predicate`

- **Type:** `( value: unknown, key: string, object: Record<string, unknown>, ) => boolean`
- **Required:** yes
- **Default:**
- **Meaning:** Returns true when `key` is a match. Called as `predicate(value, key, object)`. The last truthy result wins.

## Examples

```ts
findLastKey({
    object: { a: 1, b: 1, c: 2 },
    predicate: (value) => value === 1,
});
// "b"
```

## Edge cases

Keys are tested from the end of the insertion order. A truthy predicate result matches. A value that is not a plain object returns `undefined`. The input is not mutated. A missing or non-object arguments value raises `TypeError`.

The rules match `findKey`, except the last match wins. A value that is not a plain object returns `undefined`.

One match: That key.
No match: `undefined`.
Array, `null`, or other non-plain value: `undefined`.
`predicate` is not a function: `TypeError`.

Throws `TypeError` when `predicate` is not a function.

## Related

- [`findPath`](../find-path/find-path.md) Use it when you want the path of the first match.
- [`findValue`](../find-value/find-value.md) Use it when you want the matching value.
- [`walkObject`](../walk-object/walk-object.md) Use it when you want to visit every node.
