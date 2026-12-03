# Function reference

Every export of `@sgx4u/llm-json`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object. `parsePartialJSON` takes the text and an optional options object.

## Reading text

| Function                                                             | Parameters                                                                                                                                      | Returns                                       | Description                                                                  |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------- |
| [`extractJSON`](./src/extract-json/extract-json.md)                  | `text: string`                                                                                                                                  | `string \| undefined`                         | Returns the first JSON object or array in `text`, including a truncated one. |
| [`repairJSON`](./src/repair-json/repair-json.md)                     | `text: string`                                                                                                                                  | `string \| undefined`                         | Returns strict JSON text for model output, or `undefined` when it cannot.    |
| [`parsePartialJSON`](./src/parse-partial-json/parse-partial-json.md) | `text: string, options?: { maximumDepth?: number = 512, truncatedNumber?: "drop" \| "keep" = "drop" }`                                          | `ParsePartialJSONResult \| undefined`         | Parses JSON that may be cut off at any point.                                |
| [`parseLLMJSON`](./src/parse-llm-json/parse-llm-json.md)             | `{ text: string, schema?: StandardSchemaV1<unknown, Output>, repair?: boolean = true, partial?: boolean = false, maximumDepth?: number = 512 }` | `Promise<LLMJSONResult<Output> \| undefined>` | Extracts JSON from model output, repairs it, and validates it.               |

`ParsePartialJSONResult` is `{ value: unknown, complete: boolean, truncatedAt?: string }`. `truncatedAt` is present only when `complete` is false.

`LLMJSONResult<Output>` is `{ value: Output, complete: true, issues: readonly [] }` when the value is valid and complete, and `{ value: DeepPartial<Output>, complete: boolean, issues: readonly StandardSchemaV1.Issue[] }` otherwise.

## Factory

| Function                                                    | Parameters                                                                                                                        | Returns                   | Description                                                                             |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------- |
| [`createLLMJSON`](./src/create-llm-json/create-llm-json.md) | `{ schema?: StandardSchemaV1<unknown, Output>, repair?: boolean = true, partial?: boolean = false, maximumDepth?: number = 512 }` | `LLMJSONInstance<Output>` | Returns `parseLLMJSON` with `schema`, `repair`, `partial`, and `maximumDepth` bound in. |

## `@sgx4u/llm-json/stream`

| Function                                                                | Parameters                                                                                                                   | Returns                                   | Description                                                        |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------ |
| [`createJSONStream`](./src/create-json-stream/create-json-stream.md)    | `{ schema?: StandardSchemaV1<unknown, Output>, emit?: "changes" \| "every-chunk" = "changes", maximumDepth?: number = 512 }` | `JSONStream<Output>`                      | Returns a reader that parses a JSON value as chunks arrive.        |
| [`parseNDJSONStream`](./src/parse-ndjson-stream/parse-ndjson-stream.md) | `{ source: JSONStreamSource, schema?: StandardSchemaV1<unknown, Output>, maximumDepth?: number = 512 }`                      | `AsyncIterable<NDJSONStreamItem<Output>>` | Parses JSON Lines, including a last line that is still incomplete. |

`JSONStreamUpdate<Output>` is `{ value: DeepPartial<Output>, complete: boolean, issues?: readonly StandardSchemaV1.Issue[] }`.

`NDJSONStreamItem<Output>` is `{ value: Output | DeepPartial<Output> | undefined, complete: boolean, line: number, issues: readonly StandardSchemaV1.Issue[] }`.

## Types

`StandardSchemaV1` is the [Standard Schema](https://standardschema.dev/) v1 interface, copied into this package. `DeepPartial<Value>` makes every object field optional, recursively.
