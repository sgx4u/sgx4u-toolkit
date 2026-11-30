# `estimateTokenCount`

Estimates a token count from ASCII characters and non-ASCII code points.

## Import

```ts
import { estimateTokenCount } from "@sgx4u/chunk";
```

## Signature

```ts
function estimateTokenCount(text: string): number;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to estimate. The count uses Unicode code points, not UTF-16 code units. ASCII characters (`U+0000` through `U+007F`) cost 1/4 token. Every other code point costs 1. The sum is rounded up with `Math.ceil`.

## Examples

```ts
estimateTokenCount("hello");
// 2

estimateTokenCount("hello🙂");
// 3

estimateTokenCount("");
// 0
```

## Edge cases

Empty text is 0. Any non-empty string is at least 1, including a single space or one emoji. A surrogate pair such as `🙂` is one code point, so it is 1, even though `String#length` is 2. A grapheme made of several code points, such as a family emoji, costs one token per code point. The estimate is intentionally high for English (about 5.3 characters per token in `o200k_base`) and source code (about 4.3). It stays safe for Hindi and Bengali on older tokenizers, where `cl100k_base` is about one character per token. The ratio was measured with js-tiktoken on small samples (R&D, 30 Nov 2026, medium confidence). OpenAI's rule of thumb is about four characters per token ([What are tokens and how to count them?](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them)). Pass `countTokens` to `chunkText` when you have a real tokenizer. A value that is not a string throws `TypeError`. The message names `text` and the received value.

## Related

- [`chunkText`](../chunk-text/chunk-text.md) uses this estimate when `countTokens` is omitted.
- [`truncateMarkdownToTokens`](../truncate-markdown-to-tokens/truncate-markdown-to-tokens.md) uses it for the same default.
