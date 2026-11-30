# `omit`

Copies a plain object without the named keys.

## Import

```ts
import { omit } from "@sgx4u/object";
```

## Signature

```ts
function omit(
    omitArguments: OmitArgumentsType,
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
- **Meaning:** Own enumerable string keys to leave out. A number matches the string key of the same digits. A value that is not an array returns `undefined`.

## Examples

```ts
omit({ object: { id: 1, name: "Ada" }, keys: ["name"] });
// { id: 1 }
```

## Edge cases

Only own enumerable string keys are considered. When none of those keys are named, the same object is returned. Otherwise the result is a new object and the input is not mutated. Nested values keep their references. A null-prototype source stays null-prototype. Symbol keys and non-enumerable keys are not copied onto a new result. They remain only when the same object is returned. Dangerous keys that are copied use `Object.defineProperty`, so `Object.prototype` is unchanged. Arrays, primitives, `null`, and other non-plain values return `undefined`. A missing or non-object arguments value returns `undefined`.

No named key is present: The same object.
A new result: Enumerable string keys that were not named. Symbol keys and non-enumerable keys are not copied.
A dangerous key that is kept: Written with `Object.defineProperty`. `Object.prototype` is unchanged.
A null-prototype source: The copy is null-prototype. An unchanged object is the same reference.
An array, `null`, or a primitive: `undefined`. The function does not throw.

## Related

- [`pickBy`](../pick-by/pick-by.md) Use it when a predicate decides which keys to keep.
- [`omitBy`](../omit-by/omit-by.md) Use it when a predicate decides which keys to drop.
- [`pickPaths`](../pick-paths/pick-paths.md) Use it when you keep nested paths.
