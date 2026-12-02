---
"@sgx4u/chunk": minor
---

Summary: `truncateMarkdownToTokens` accepts a locale for sentence boundaries.

Added: `truncateMarkdownToTokens` takes an optional `locale` for sentence and grapheme boundaries, defaulting to `"en"`. `createChunker(...).truncateMarkdownToTokens` still uses the chunker's locale when the call omits `locale`, and a defined `locale` on the call replaces it.
