# `createJSONStream`

Returns a reader that parses a JSON value as chunks arrive.

## Import

```ts
import { createJSONStream } from "@sgx4u/llm-json/stream";
```

## Signature

```ts
function createJSONStream<Output = unknown>(
    options?: CreateJSONStreamOptions<Output>,
): JSONStream<Output>;
```

## Parameters

### `schema`

- **Type:** `StandardSchemaV1<unknown, Output>`
- **Required:** no
- **Default:** omitted. The stream is not validated.
- **Meaning:** Checked once, when the value is complete. Issues are placed on the last update.

### `emit`

- **Type:** `"changes" | "every-chunk"`
- **Required:** no
- **Default:** `"changes"`
- **Meaning:** `"changes"` yields when the parsed value or `complete` changes. `"every-chunk"` also yields after a chunk that did not change it.

### `maximumDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `512`
- **Meaning:** Deepest container nesting that is still parsed. Past this, the iterator stops.

## Examples

```ts
const updates = [];
for await (const update of createJSONStream().read(stream)) {
    updates.push(update);
}
```

## Edge cases

`read` accepts a `ReadableStream` or an async iterable of strings or `Uint8Array` chunks. Bytes are decoded as UTF-8 with a streaming decoder, so a code unit split across chunks stays intact. A number is not emitted until `,`, `}`, `]`, or whitespace follows it, so an emitted value only grows. Text after the first complete value is ignored, the way `parseLLMJSON` and `extractJSON` keep only the first value: the complete update is yielded, the source is cancelled and the iterator ends, whether the text arrives in the same chunk as the value or a later one. Text that is malformed inside the value, such as `12x`, ends the iterator without a value from that chunk. An update is yielded only when the value or `complete` changed, so a chunk that only names an object key adds none in `"changes"` mode. With a `schema`, the update with `complete: true` is held until the stream ends and is yielded once, carrying the schema output or the issues, so a caller that stops at the first complete update still sees the validation. Cancelling the iteration cancels the reader and releases its lock. A bad option throws `TypeError` or `RangeError` at creation. A bad `source` throws `TypeError` when `read` is called. A chunk that is neither text nor bytes throws `TypeError`.

## Related

- [`parseNDJSONStream`](../parse-ndjson-stream/parse-ndjson-stream.md) reads JSON Lines instead of one JSON value.
- [`parsePartialJSON`](../parse-partial-json/parse-partial-json.md) parses one string, with the same pending-number rule as `"drop"`.
