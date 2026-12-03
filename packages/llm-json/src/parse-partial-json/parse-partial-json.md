# `parsePartialJson`

Parses JSON that may be cut off at any point.

## Import

```ts
import { parsePartialJson } from "@sgx4u/llm-json";
```

## Signature

```ts
function parsePartialJson(
    text: string,
    options?: ParsePartialJsonOptions,
): ParsePartialJsonResult | undefined;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Strict JSON, possibly truncated. Comments, single quotes, and trailing commas are not repaired.

### `maximumDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `512`
- **Meaning:** Deepest container nesting that is still parsed. The root container counts as 1. A deeper value makes the function return `undefined`.

### `truncatedNumber`

- **Type:** `"drop" | "keep"`
- **Required:** no
- **Default:** `"drop"`
- **Meaning:** A lexically complete number that touches the end of `text`. `"drop"` leaves its key or element out, because `12` may still become `123`. `"keep"` includes it. `-`, `1.`, and `1e` are never completed.

## Examples

```ts
parsePartialJson('{"a": 12');
// { value: {}, complete: false, truncatedAt: "/a" }

parsePartialJson('{"a": 12', { truncatedNumber: "keep" });
// { value: { a: 12 }, complete: false, truncatedAt: "/a" }

parsePartialJson("[1, 2, 3");
// { value: [1, 2], complete: false, truncatedAt: "/2" }
```

## Edge cases

`complete` is true only when `text` is one whole JSON value, and `truncatedAt` is then omitted. `truncatedAt` names the element or key being read, so it is `/1/0` for `[[1],[`, and the next index when no value has started, as in `/2` for `[1, 2,`. A partial string is kept. A partial literal such as `tru`, and a key with no value, are dropped. Malformed text, such as `{"a" 1}` or `[1,,2]`, returns `undefined` rather than a partial value. Empty text returns `undefined`. `"__proto__"` is an own data property, the same way `JSON.parse` stores it. A non-string `text`, a non-object `options`, or a bad `truncatedNumber` throws `TypeError`. A `maximumDepth` that is not an integer greater than or equal to 1 throws `RangeError`.

## Related

- [`repairJson`](../repair-json/repair-json.md) fixes model syntax before a strict parse.
- [`parseLlmJson`](../parse-llm-json/parse-llm-json.md) extracts, repairs, and validates in one call.
