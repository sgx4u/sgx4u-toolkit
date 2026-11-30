# `pick`

Copies the named own keys onto a new object.

## Import

```ts
import { pick } from "@sgx4u/object";
```

## Signature

```ts
function pick(
    pickArguments: PickArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A plain object. Arrays, primitives, and `null` return `undefined`.

### `keys`

- **Type:** `readonly PropertyKey[]`
- **Required:** yes
- **Default:**
- **Meaning:** Own keys to copy, in the order they should appear. Missing keys are left out. A value that is not an array returns `undefined`.

## Examples

```ts
pick({ object: { id: 1, name: "Ada" }, keys: ["id", "missing"] });
// { id: 1 }
```

## Edge cases

Keys that are not own properties are left out. The result follows the order of `keys`, without duplicates of a key that was already copied. Arrays, primitives, `null`, functions, and class instances return `undefined`. The input is not mutated. Nested values keep their references. A dangerous own key is written with `Object.defineProperty`, so an explicit pick of `__proto__`, `prototype`, or `constructor` does not change `Object.prototype`. A missing or non-object arguments value returns `undefined`.

A key that is not an own property: Omitted. Inherited keys are not copied.
The same key twice: Written once, at its first position.
A number key such as `1`: Matches the string property `"1"`.
A named symbol, or a non-enumerable own key: Copied. The copy is enumerable.
`__proto__`, `prototype`, or `constructor`: Copied with `Object.defineProperty`, so `Object.prototype` is unchanged.
A null-prototype source: The result is null-prototype.
`keys` is a string, or `object` is an array, `null`, or a primitive: `undefined`. The function does not throw.

## Related

- [`omit`](../omit/omit.md) Use it when you drop a list of keys.
- [`pickBy`](../pick-by/pick-by.md) Use it when a predicate decides which keys to keep.
- [`omitBy`](../omit-by/omit-by.md) Use it when a predicate decides which keys to drop.
