# `parseJSON`

Parses JSON text and drops `__proto__`, `prototype`, and `constructor`.

## Import

```ts
import { parseJSON } from "@sgx4u/object";
```

## Signature

```ts
function parseJSON(text: string): unknown;
function parseJSON(parseJSONArguments: ParseJSONArgumentsType): unknown;
function parseJSON(text: unknown): unknown;
```

## Parameters

Pass the value directly, or pass one object with these fields.

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** JSON text. A non-string returns `undefined`.

### `reviver`

- **Type:** `JSONReviverType`
- **Required:** no
- **Default:** omitted. No reviver runs.
- **Meaning:** Called for every value, from the inside out. A dangerous key is still dropped when this returns a value for it.

## Examples

```ts
parseJSON('{"id":1}');
// { id: 1 }

parseJSON({
    text: '{"__proto__":{"admin":true},"role":"user"}',
    reviver: (_key, value) => value,
});
// { role: "user" }
```

## Edge cases

Pass a string, or `{ text, reviver }`. Invalid JSON and a non-string `text` return `undefined`. A reviver still cannot keep a dangerous key. The reviver runs inside `JSON.parse`, and a final walk drops dangerous keys a reviver may have built itself.

`JSON.parse` runs with a reviver wrapper. When the current key is dangerous, the wrapper returns `undefined`, which deletes that key, even if the caller's reviver returned a value for it. A final walk also drops dangerous keys on objects the reviver built. Objects with none of those keys keep their references.

Invalid JSON returns `undefined`. A non-string `text`, or an argument that is neither a string nor the options object, returns `undefined`. A `SyntaxError` from `JSON.parse` is caught. Other errors, including a throw from the reviver, propagate.

`"null"`, `"0"`, `"[]"`: `null`, `0`, `[]`.
`"{"`, `""`: `undefined`.
A number, `null`, or other non-string: `undefined`.
`{ text, extra }`: `undefined`, because it is not the options object.
`reviver` present and not a function: `TypeError`.
Dangerous key inside a reviver result: Removed, without mutating the reviver's object.

## Related

- [`stringifyJSON`](../stringify-json/stringify-json.md) Use it when you need JSON text.
- [`isJSONValue`](../is-json-value/is-json-value.md) Use it when the value is JSON data.
- [`isJSONArray`](../is-json-array/is-json-array.md) Use it when the value is a JSON array.
