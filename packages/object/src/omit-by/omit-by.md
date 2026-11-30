# `omitBy`

Copies a plain object without the keys selected by `predicate`.

## Import

```ts
import { omitBy } from "@sgx4u/object";
```

## Signature

```ts
function omitBy(
    omitByArguments: OmitByArgumentsType,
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
- **Meaning:** Return `true` to drop the key. `value` is the own value, `key` is the enumerable string key, and `object` is the input.

## Examples

```ts
omitBy({
    object: { id: 1, name: "Ada" },
    predicate: (value) => typeof value === "string",
});
// { id: 1 }
```

## Edge cases

The predicate is called as `predicate(value, key, object)` for each own enumerable string key. A truthy result drops the key. When every key is kept, the same object is returned. Otherwise the result is a new object. The input is not mutated. Nested values keep their references. Dangerous keys that remain are written with `Object.defineProperty`. Symbol keys are not visited and are not copied onto a new result. Arrays, primitives, `null`, and other non-plain values return `undefined` and the predicate is not called. A predicate that is not a function raises `TypeError` before that check. A missing or non-object arguments value raises `TypeError`.

The predicate returns false for every key: The same object.
A new result: Symbol keys and non-enumerable keys are not copied.
A dangerous key that remains: Written with `Object.defineProperty`.
`object` is an array, `null`, or a primitive: `undefined`. The predicate is not called.
`predicate` is not a function: `TypeError`, including when `object` is invalid.

## Related

- [`pickPaths`](../pick-paths/pick-paths.md) Use it when you keep nested paths.
- [`omitPaths`](../omit-paths/omit-paths.md) Use it when you drop nested paths.
- [`splitObject`](../split-object/split-object.md) Use it when you need both the kept and the dropped keys.
