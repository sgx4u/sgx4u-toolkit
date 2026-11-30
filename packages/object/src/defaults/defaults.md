# `defaults`

Fills missing and `undefined` keys on a shallow copy.

## Import

```ts
import { defaults } from "@sgx4u/object";
```

## Signature

```ts
function defaults(
    defaultsArguments: DefaultsArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Source of truth. A value that is not object-like makes `defaults` return `undefined`.

### `defaults`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** One object, or a list of objects, applied from left to right. A value that is neither object-like nor an array makes `defaults` return `undefined`.

## Examples

```ts
defaults({
    object: { a: 1, b: undefined, c: null },
    defaults: { b: 2, c: 3, d: 4 },
});
// { a: 1, b: 2, c: null, d: 4 }
```

## Edge cases

`object` wins. Each defaults object then fills keys that are still missing or `undefined`. A present `null`, `0`, or `""` stays. Nested objects are not merged; a present object is kept by reference. The result is always a new dictionary, including when `object` is an array. Dangerous keys are skipped. The inputs are not mutated. An array `defaults` is a list of sources. A single object is one source.

Present `null`, `0`, or `""`: Kept.
Present `undefined`, or a missing key: Filled by the first default that has that key.
Nested object already present: Kept by reference. Its keys are not filled.
`object` is an array: A new dictionary of the array's enumerable keys.
Dangerous keys: Skipped. A JSON `__proto__` payload does not set `({}).polluted`.
`object` is `null`, a primitive, or a function: `undefined`.

## Related

- [`defaultsDeep`](../defaults-deep/defaults-deep.md) Use it when that fill should walk nested objects.
- [`assign`](../assign/assign.md) Use it when a shallow merge is enough.
- [`mergeDeep`](../merge-deep/merge-deep.md) Use it when nested objects should merge.
