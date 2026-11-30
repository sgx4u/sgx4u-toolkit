# `toMap`

Copies the own enumerable string keys of `object` into a `Map`.

## Import

```ts
import { toMap } from "@sgx4u/object";
```

## Signature

```ts
function toMap(object: unknown): Map<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Symbol keys are not included. Insertion order is preserved. A value that is not object-like returns `undefined`. The input is not mutated.

## Examples

```ts
toMap({ id: 1, name: "Ada" });
// Map { "id" => 1, "name" => "Ada" }
```

## Edge cases

Insertion order is preserved. Symbol keys are not included. Array indexes are the strings `"0"`, `"1"`, and so on. A value that is not object-like returns `undefined`. The input is not mutated.

Plain object: A map of its string keys.
Array: Index names as strings.
Object with symbol keys: Those symbols are absent.
`null`, a primitive, or a function: `undefined`.

## Related

- [`fromMap`](../from-map/from-map.md) Use it when you want a plain object built from a `Map`.
- [`isMap`](../is-map/is-map.md) Use it when the value is a `Map`.
- [`isSet`](../is-set/is-set.md) Use it when the value is a `Set`.
