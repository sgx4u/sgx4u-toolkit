# `evolve`

Returns a copy of `object` with `transformations` applied by key.

## Import

```ts
import { evolve } from "@sgx4u/object";
```

## Signature

```ts
function evolve(
    evolveArguments: EvolveArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to evolve. A value that is not a plain object returns `undefined`.

### `transformations`

- **Type:** `EvolveRuleType`
- **Required:** yes
- **Default:**
- **Meaning:** Functions and nested plain objects, keyed like `object`. A listed key that is missing from `object` is skipped.

## Examples

```ts
evolve({
    object: { name: "ada", address: { city: " paris " } },
    transformations: {
        name: (value) => String(value).toUpperCase(),
        address: { city: (value) => String(value).trim() },
    },
});
// { name: "ADA", address: { city: "paris" } }
```

## Edge cases

A function is called with the value at the same key. A nested plain object evolves that key recursively. Keys that are not listed keep their original references. A missing listed key is skipped. The inputs are not mutated. When nothing changes, the same object is returned. A missing or non-object arguments value returns `undefined`.

A function is called with the value at that key. A nested plain object evolves that value when the value is also a plain object. A listed key that is missing is skipped. Keys that are not listed keep their original references. When no listed key changes the value, the original object is returned.

A value that is not a plain object returns `undefined`. Arrays are not evolved. When `transformations` is not a plain object, the original object is returned.

Listed key is missing: Skipped.
Nested rule on a non-plain value: That value is kept.
No key changes: The same object reference.
`null`, an array, or a primitive: `undefined`.
