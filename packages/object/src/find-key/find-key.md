# `findKey`

Returns the first own enumerable string key that matches `predicate`.

## Import

```ts
import { findKey } from "@sgx4u/object";
```

## Signature

```ts
function findKey(findKeyArguments: FindKeyArgumentsType): string | undefined;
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
- **Meaning:** Returns true when `key` is the match. Called as `predicate(value, key, object)` in insertion order.

## Examples

```ts
findKey({
    object: { id: 1, name: "Ada" },
    predicate: (value) => value === "Ada",
});
// "name"
```

## Edge cases

Keys are tested in insertion order. A truthy predicate result matches. A value that is not a plain object returns `undefined`. The input is not mutated. A missing or non-object arguments value raises `TypeError`.

Only a plain object is searched. Arrays, class instances, `null`, and primitives return `undefined`. An own `__proto__`, `prototype`, or `constructor` key is read with its own value.

No truthy predicate result: `undefined`.
Array, `null`, or class instance: `undefined`.
`predicate` is not a function: `TypeError`.

Throws `TypeError` when `predicate` is not a function.

## Related

- [`findLastKey`](../find-last-key/find-last-key.md) Use it when you want the last matching key.
- [`findPath`](../find-path/find-path.md) Use it when you want the path of the first match.
- [`findValue`](../find-value/find-value.md) Use it when you want the matching value.
