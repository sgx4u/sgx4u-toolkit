# `zipToObject`

Builds a record from keys and values.

## Import

```ts
import { zipToObject } from "@sgx4u/array";
```

## Signature

```ts
function zipToObject(
    zipToObjectArguments: ZipToObjectArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `keys`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** Keys. Each one is passed through `String`.

### `values`

- **Type:** `readonly unknown[] | ((key: unknown, index: number) => unknown)`
- **Required:** yes
- **Default:**
- **Meaning:** Values aligned with `keys`, or a function of the original key and its index.

## Examples

```ts
zipToObject({ keys: ["a", "b"], values: [1, 2] });
// { a: 1, b: 2 }
zipToObject({
    keys: ["a", "b"],
    values: (key, index) => index,
});
// { a: 0, b: 1 }
zipToObject({ keys: ["a", "b"], values: [1] });
// { a: 1, b: undefined }
```

## Edge cases

`values` is an array or `(key, index) => unknown`. A missing array entry is `undefined`. A later duplicate key replaces the earlier value.

Builds a `Record<string, unknown>` from keys and values. Keys are stringified with `String`. A symbol becomes `String(symbol)`, for example `"Symbol(id)"`.

`null`, a string, or another non-object returns `undefined`. `keys` that is missing or not an array throws `TypeError`. `{}`, a typed array, a `Set`, and a generator take this path. `values` that is missing, or that is neither an array nor a function, throws `TypeError`. Empty `keys` returns `{}` and does not call a value function. A hole in `values` is `undefined`. The key and value arrays are not mutated. The result is a new object. The key `__proto__` is stored as an own property. It does not replace the object's prototype.
