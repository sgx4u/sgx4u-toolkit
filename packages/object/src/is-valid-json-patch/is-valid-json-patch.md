# `isValidJSONPatch`

Reports whether `value` is an array of well-formed RFC 6902 operations.

## Import

```ts
import { isValidJSONPatch } from "@sgx4u/object/json-patch";
```

## Signature

```ts
function isValidJSONPatch(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Each operation needs an `op` of `"add"`, `"remove"`, `"replace"`, `"move"`, `"copy"`, or `"test"`, and a `path` that is an RFC 6901 pointer. `"add"`, `"replace"`, and `"test"` need an own `value`. `"move"` and `"copy"` need a `from` pointer. Extra fields are allowed. An empty array is valid. The function does not throw.

## Examples

```ts
isValidJSONPatch([]);
// true
isValidJSONPatch([{ op: "remove", path: "/a" }]);
// true
isValidJSONPatch([{ op: "add", path: "/a" }]);
// false
isValidJSONPatch({ op: "remove", path: "/a" });
// false
isValidJSONPatch(null);
// false
```

## Edge cases

`[{ op: "test", path: "", value: 1 }]`: `true`.
`[{ op: "move", from: "/a", path: "/b", extra: true }]`: `true`.
`[{ op: "add", path: "a", value: 1 }]`: `false`.
`[{ op: "copy", path: "/a" }]`: `false`.
`null`, a number, one operation object that is not inside an array: `false`.
