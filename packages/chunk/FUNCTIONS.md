# Function reference

Every export of `@sgx4u/chunk`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object.

## Token estimate

| Function             | Parameters     | Returns  | Description                                                              |
| -------------------- | -------------- | -------- | ------------------------------------------------------------------------ |
| `estimateTokenCount` | `text: string` | `number` | Estimates a token count from ASCII characters and non-ASCII code points. |

## Chunks

`ChunkType` is `{ text: string; index: number; start: number; end: number; tokenCount: number; headingPath: string[] }`.

`CountTokensType` is `(text: string) => number`.

`ChunkPresetType` is `"default" | "openai"`.

| Function        | Parameters                                                                                                                                                                                   | Returns       | Description                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------- |
| `chunkText`     | `{ text: string, maxTokens?: number = 800, overlapTokens?: number = 120, countTokens?: CountTokensType = estimateTokenCount, locale?: string = "en", preset?: ChunkPresetType = "default" }` | `ChunkType[]` | Splits text into token-bounded chunks with source offsets.    |
| `chunkMarkdown` | same as `chunkText`                                                                                                                                                                          | `ChunkType[]` | Splits Markdown into token-bounded chunks with heading paths. |

## Truncation

| Function                   | Parameters                                                                                                                                                                                                                       | Returns                                                                                    | Description                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `truncateMarkdownToTokens` | `{ markdown: string, maxTokens: number, countTokens?: CountTokensType = estimateTokenCount, locale?: string = "en", marker?: ((omitted: { blocks: number, tokens: number }) => string) \| null, minimumCodeLines?: number = 3 }` | `{ markdown: string, truncated: boolean, omittedBlocks: number, estimatedTokens: number }` | Keeps a token-bounded prefix of Markdown and appends one omission marker. |

The default `marker` is `` (omitted) => `<!-- truncated: ${omitted.blocks} blocks, ~${omitted.tokens} tokens omitted -->` ``.

## `createChunker`

```ts
function createChunker(config?: CreateChunkerArgumentsType): ChunkerType;
```

Returns chunking functions with `config` bound in as the defaults.

### `maxTokens`

- **Type:** `number`
- **Default:** `800`

### `overlapTokens`

- **Type:** `number`
- **Default:** `120`

### `countTokens`

- **Type:** `CountTokensType`
- **Default:** `estimateTokenCount`

### `locale`

- **Type:** `string`
- **Default:** `"en"`

### `preset`

- **Type:** `ChunkPresetType`
- **Default:** `"default"`

A defined field on a later call replaces the stored default. An omitted field, or one set to `undefined`, keeps the stored default. The token budget is `maxTokens` on the call, then a `maxTokens` stored here, then the call's `preset`, then the stored `preset`, then 800. `overlapTokens` uses the same order. A later `preset` does not replace a `maxTokens` or `overlapTokens` that was set explicitly. `ChunkerType.truncateMarkdownToTokens` may omit `maxTokens`. The stored ceiling is used. A defined `locale` on that call replaces the stored locale.
