# `sanitizeObject`

Copies `object` and drops `__proto__`, `prototype`, and `constructor`.

## Import

```ts
import { sanitizeObject } from "@sgx4u/object";
```

## Signature

```ts
function sanitizeObject(
    sanitizeObjectArguments: SanitizeObjectArgumentsType,
): object | undefined;
function sanitizeObject(object: unknown): object | undefined;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to copy. A value that is not object-like returns `undefined`.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Copy nested values. When false, one level is copied and nested values are shared.

## Examples

```ts
sanitizeObject({ id: 1 });
// { id: 1 }

sanitizeObject({ deep: false, object: { id: 1, nested: { ok: 2 } } });
```

## Edge cases

Pass an object, or `{ object, deep }`. `deep` uses `cloneDeepValue` with prototypes stripped and dangerous keys skipped. Cycles are preserved on the clone. A shallow copy drops dangerous keys at the top level only. The input is not mutated.

`deep` defaults to true. A deep copy uses `cloneDeepValue` with prototypes stripped, dangerous keys skipped, and cycles preserved on the clone. A null prototype stays null. A class instance becomes a plain object of its own enumerable string keys.

`deep: false` copies one level. Nested values are shared, and dangerous keys are dropped only at that level. Arrays are sliced. A value that is not object-like returns `undefined`.

Own dangerous key: Dropped, at every level when `deep` is true.
`deep: false`: Nested objects are the same references.
Cycle: The clone points at the cloned node.
`null`, a string, or a number: `undefined`.

## Related

- [`removeEmptyValues`](../remove-empty-values/remove-empty-values.md) Use it when empty values are dropped.
- [`maskValues`](../mask-values/mask-values.md) Use it when selected paths are replaced and the rest stays.
