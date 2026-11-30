# `splitObject`

Splits a plain object into the named keys and the rest.

## Import

```ts
import { splitObject } from "@sgx4u/object";
```

## Signature

```ts
function splitObject(
    splitObjectArguments: SplitObjectArgumentsType,
): SplitObjectResultType | undefined;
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
- **Meaning:** Own enumerable string keys to place in `picked`. Every other enumerable string key is placed in `omitted`. A number matches the string key of the same digits.

## Examples

```ts
splitObject({ object: { id: 1, name: "Ada" }, keys: ["id"] });
// { picked: { id: 1 }, omitted: { name: "Ada" } }
```

## Edge cases

Each own enumerable string key is visited once and written to either `picked` or `omitted`. Missing names are left out of `picked`. Both results are new objects. The input is not mutated. Nested values keep their references. A null-prototype source produces null-prototype results. Dangerous keys are written with `Object.defineProperty`. Symbol keys and non-enumerable keys are not copied. Arrays, primitives, `null`, and other non-plain values return `undefined`. A missing or non-object arguments value returns `undefined`.

A named key that is missing: Left out of `picked`. It is not created.
`keys` is empty: `picked` is empty. `omitted` has every enumerable string key and is not the input.
Symbol keys and non-enumerable keys: Not copied to either side.
A dangerous key: Written with `Object.defineProperty` onto the side that receives it.
A null-prototype source: Both results are null-prototype.
An array, `null`, or a primitive: `undefined`. The function does not throw.

## Related

- [`pick`](../pick/pick.md) Use it when you keep a list of keys.
- [`omit`](../omit/omit.md) Use it when you drop a list of keys.
- [`pickBy`](../pick-by/pick-by.md) Use it when a predicate decides which keys to keep.
