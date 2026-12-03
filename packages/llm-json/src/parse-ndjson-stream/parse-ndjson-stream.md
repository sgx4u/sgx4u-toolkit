# `parseNdjsonStream`

Parses JSON Lines, including a last line that is still incomplete.

## Import

```ts
import { parseNdjsonStream } from "@sgx4u/llm-json/stream";
```

## Signature

```ts
function parseNdjsonStream<Output = unknown>(
    options: ParseNdjsonStreamOptions<Output>,
): AsyncIterable<NdjsonStreamItem<Output>>;
```

## Parameters

### `source`

- **Type:** `JsonStreamSource`
- **Required:** yes
- **Default:**
- **Meaning:** A `ReadableStream` or async iterable of strings or `Uint8Array` chunks. Lines end on `\n`. A preceding `\r` is not part of the line.

### `schema`

- **Type:** `StandardSchemaV1<unknown, Output>`
- **Required:** no
- **Default:** omitted. Complete lines are not validated.
- **Meaning:** Checked for each complete line. An incomplete line is not validated.

### `maximumDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `512`
- **Meaning:** Deepest container nesting that is still parsed on a line.

## Examples

```ts
for await (const item of parseNdjsonStream({ source })) {
    item.value;
    item.line;
}
```

## Edge cases

Blank lines are counted in `line` and do not yield an item. A malformed line yields `value: undefined`, `complete: false`, and one issue, and the iterator continues. The last line may have no trailing newline. While that line is incomplete, its items have `complete: false`, and a partial item is yielded only when the value changed. When the stream ends on that line, the last item is the latest partial item and is not repeated. A line with text after its value, such as `{"a":1} junk`, is malformed like any other bad line. A bad option or `source` throws `TypeError`. A bad `maximumDepth` throws `RangeError`.

## Related

- [`createJsonStream`](../create-json-stream/create-json-stream.md) reads one JSON value rather than one value per line.
