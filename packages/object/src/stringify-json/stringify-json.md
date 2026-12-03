# `stringifyJSON`

Stringifies a value with `JSON.stringify` rules.

## Import

```ts
import { stringifyJSON } from "@sgx4u/object";
```

## Signature

```ts
function stringifyJSON(
    stringifyJSONArguments: StringifyJSONArgumentsType,
): string | undefined;
function stringifyJSON(value: unknown): string | undefined;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to stringify. A non-JSON value follows `JSON.stringify`.

### `space`

- **Type:** `string | number`
- **Required:** no
- **Default:** omitted. No extra indent is written.
- **Meaning:** Indent, using the same rules as `JSON.stringify`. A number becomes that many spaces, capped at 10. A string is used as the indent, capped at 10 characters.

### `stable`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Sort object keys by UTF-16 code unit order. Array order is unchanged. The sort is `Array.prototype.sort` on the keys, not `localeCompare`.

### `circular`

- **Type:** `StringifyCircularType`
- **Required:** no
- **Default:** `"throw"`
- **Meaning:** What to do when a value points at an ancestor.

## Examples

```ts
stringifyJSON({ b: 1, a: 2 });
// '{"b":1,"a":2}'

stringifyJSON({ stable: true, value: { b: 1, a: 2 } });
// '{"a":2,"b":1}'
```

## Edge cases

`undefined`, a function, a symbol, or a bigint at the root returns `undefined`. A nested bigint throws `TypeError`, matching `JSON.stringify`. `toJSON`, boxed primitives, dates, holes, and indentation follow `JSON.stringify`.

`stable: true` sorts object keys with the default string sort, which is UTF-16 code unit order, not `localeCompare`. Array order is unchanged.

`circular` defaults to `"throw"`, which raises `RangeError` when a value points at an ancestor. `"skip"` omits that object key and writes `null` for an array element. `"replace"` writes the JSON string `"[Circular]"`. `"preserve"` and any other value throw `RangeError`. `space` uses the same number and string rules as `JSON.stringify`, including the 10-character cap.

Root `undefined`, function, symbol, or bigint: `undefined`.
Nested bigint: `TypeError`.
Cycle, default `circular`: `RangeError`.
`circular: "skip"` on an object key: The key is omitted.
`circular: "skip"` on an array element: `null`.
`circular: "replace"`: `"[Circular]"`.
`circular: "preserve"`: `RangeError`.
`{ value: 1, extra: 2 }`: Stringified as data, not as options.

Throws `RangeError` when `circular` is not `"throw"`, `"skip"`, or `"replace"`, or when a cycle is rejected. Throws `TypeError` when a nested bigint is serialized.

## Related

- [`isJSONValue`](../is-json-value/is-json-value.md) Use it when the value is JSON data.
- [`isJSONArray`](../is-json-array/is-json-array.md) Use it when the value is a JSON array.
- [`isValidJSON`](../is-valid-json/is-valid-json.md) Use it when the input is text that `parseJSON` accepts.
