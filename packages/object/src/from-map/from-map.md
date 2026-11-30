# `fromMap`

Copies a `Map` into a plain object.

## Import

```ts
import { fromMap } from "@sgx4u/object";
```

## Signature

```ts
function fromMap(map: unknown): Record<string, unknown> | undefined;
```

## Parameters

### `map`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** String keys are copied. Symbol keys are copied. Number keys and every other key are skipped. `__proto__`, `prototype`, and `constructor` are skipped, so they cannot change `Object.prototype`. A value that is not a `Map` returns `undefined`.

## Examples

```ts
fromMap(
    new Map([
        ["id", 1],
        ["name", "Ada"],
    ]),
);
// { id: 1, name: "Ada" }
```

## Edge cases

String keys are copied in map order. Symbol keys are kept. Number keys, object keys, and every other non-string, non-symbol key are skipped. `__proto__`, `prototype`, and `constructor` are skipped, so they cannot change `Object.prototype`. A value that is not a `Map` returns `undefined`.

`Map` of string keys: A plain object.
Number key: Skipped.
Symbol key: Copied.
`"__proto__"`, `"prototype"`, `"constructor"`: Skipped.
A plain object, array, or `WeakMap`: `undefined`.

## Related

- [`isMap`](../is-map/is-map.md) Use it when the value is a `Map`.
- [`isSet`](../is-set/is-set.md) Use it when the value is a `Set`.
- [`isWeakMap`](../is-weak-map/is-weak-map.md) Use it when the value is a `WeakMap`.
