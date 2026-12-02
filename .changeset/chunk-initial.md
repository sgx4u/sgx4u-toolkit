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
