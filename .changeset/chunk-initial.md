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
