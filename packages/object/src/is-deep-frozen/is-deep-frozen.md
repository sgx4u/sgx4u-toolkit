# `isDeepFrozen`

Reports whether `value` is frozen all the way down.

## Import

```ts
import { isDeepFrozen } from "@sgx4u/object";
```

## Signature

```ts
function isDeepFrozen(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Primitives, including `null`, return `true`. A frozen object that holds a mutable nested object returns `false`. Map and set contents are included. Cycles are visited once. `WeakMap` and `WeakSet` contents cannot be read, so only the container is checked. The function does not throw.

## Examples

```ts
isDeepFrozen(1);
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`freezeDeep`](../freeze-deep/freeze-deep.md) Use it when you want to freeze the graph.
- [`sealDeep`](../seal-deep/seal-deep.md) Use it when you want to seal the graph.
- [`preventExtensionsDeep`](../prevent-extensions-deep/prevent-extensions-deep.md) Use it when you want to stop new properties without sealing.
