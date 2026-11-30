# `pickBy`

Copies the own enumerable string keys selected by `predicate`.

## Import

```ts
import { pickBy } from "@sgx4u/object";
```

## Signature

```ts
function pickBy(
    pickByArguments: PickByArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A plain object. Arrays, primitives, and `null` return `undefined`.

### `predicate`

- **Type:** `( value: unknown, key: string, object: Record<string, unknown>, ) => boolean`
- **Required:** yes
- **Default:**
- **Meaning:** Return `true` to copy the key. `value` is the own value, `key` is the enumerable string key, and `object` is the input.

## Examples

```ts
pickBy({
    object: { id: 1, name: "Ada" },
    predicate: (value) => typeof value === "number",
});
// { id: 1 }
```

## Edge cases

The predicate is called as `predicate(value, key, object)` for each own enumerable string key. A truthy result copies the key. The result is always a new object when `object` is a plain object, including when no key is selected. The input is not mutated. Nested values keep their references. Dangerous keys that the predicate selects are written with `Object.defineProperty`. Symbol keys are not visited. Arrays, primitives, `null`, and other non-plain values return `undefined` and the predicate is not called. A predicate that is not a function raises `TypeError` before that check. A missing or non-object arguments value raises `TypeError`.

No key is selected: A new empty object, not the input.
An own value of `undefined` that the predicate accepts: The key is copied and its value stays `undefined`.
Symbol keys: Not visited.
A dangerous key the predicate accepts: Written with `Object.defineProperty`.
`object` is an array, `null`, or a primitive: `undefined`. The predicate is not called.
`predicate` is not a function: `TypeError`, including when `object` is invalid.

## Related

- [`omitBy`](../omit-by/omit-by.md) Use it when a predicate decides which keys to drop.
- [`pickPaths`](../pick-paths/pick-paths.md) Use it when you keep nested paths.
- [`omitPaths`](../omit-paths/omit-paths.md) Use it when you drop nested paths.
