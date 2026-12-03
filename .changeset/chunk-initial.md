---
"@sgx4u/chunk": minor
---

Summary: First release of @sgx4u/chunk, for token-bounded text and Markdown chunks.

Added: `estimateTokenCount` estimates a token count from ASCII characters and non-ASCII code points. A non-empty string is at least 1.

Added: `chunkText` splits text into chunks that stay within `maxTokens`, with sentence-aligned overlap and UTF-16 source offsets.

Added: `chunkMarkdown` splits Markdown the same way, keeps fenced code, tables, and list items whole until they exceed `maxTokens`, and reports `headingPath`.

Added: `truncateMarkdownToTokens` keeps a prefix of the Markdown within `maxTokens` and appends one omission marker.

Added: `createChunker` returns those functions with `maxTokens`, `overlapTokens`, `countTokens`, `locale`, and `preset` bound.

Added: `ChunkType` is one chunk, with `text`, `index`, `start`, `end`, `tokenCount`, and `headingPath`.

Fixed: `chunkMarkdown` no longer cuts a word in prose when the next word does not fit the room left in a chunk. It closes the chunk early and starts the next one with the whole word. A word is cut only when it alone is longer than a chunk.

Fixed: `chunkMarkdown` and `truncateMarkdownToTokens` close and reopen a split code fence with the document's own line break. A CRLF document no longer gets bare LF lines inside a chunk.

Fixed: `chunkText` and `chunkMarkdown` find how many pieces fit by doubling from the start of the group and then bisecting, and `chunkMarkdown` finds the blocks an overlap would cut by binary search. A prose document of about 1.4 million characters now takes a fraction of a second, where `countTokens` used to be given about half of the document for each chunk and the overlap check read every block for each chunk. Chunks are the same for `estimateTokenCount` and for any `countTokens` that never counts fewer tokens for a longer text.

Fixed: `chunkMarkdown` and `chunkText` pack pieces by bisection, and `chunkMarkdown` returns a fitting document as one chunk without re-counting a growing prefix. A document of many short paragraphs with a large `maxTokens` now takes milliseconds, not hundreds of milliseconds that grew with the square of the paragraph count. The result is the same for `estimateTokenCount` and for any `countTokens` that never counts fewer tokens for a longer text. A counter that does can pack a shorter group than the longest one that fits, and each chunk still stays within `maxTokens`.

Fixed: `truncateMarkdownToTokens` no longer scores every cut point against the whole document. A 20,000-line code block, a 5,000-row table, or about 600 KB of paragraphs and lists with a 100-token budget now takes tens of milliseconds, not tens of seconds. The result is the same for `estimateTokenCount` and for any `countTokens` that never counts fewer tokens for a longer text. A counter that does can get a shorter cut than the longest one that fits, and the result still never exceeds `maxTokens`.

Added: `truncateMarkdownToTokens` takes an optional `locale` for sentence and grapheme boundaries, defaulting to `"en"`. `createChunker(...).truncateMarkdownToTokens` still uses the chunker's locale when the call omits `locale`, and a defined `locale` on the call replaces it.

Changed: `estimateTokenCount` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date`, instead of `Object.prototype.toString` tags. Other thrown errors that name a received value use the same labels.

Changed: `chunkText` now throws `chunkText: expected "options.maxTokens" to be a positive integer, but received a function named parse.` Other thrown errors in the package use the same shape, including option paths such as `config.maxTokens` on `createChunker` and `options.marker`.

Fixed: `createChunker` no longer lets a later `preset` replace a `maxTokens` or `overlapTokens` that was set explicitly. The token budget is `maxTokens` on the call, then a `maxTokens` stored on the chunker, then the call's `preset`, then the stored `preset`, then 800. `overlapTokens` uses the same order, so a preset still supplies the size that was not set explicitly.
