---
"@sgx4u/chunk": patch
---

Summary: `truncateMarkdownToTokens` trims long documents in time that grows with the document length.

Fixed: `truncateMarkdownToTokens` no longer scores every cut point against the whole document. A 20,000-line code block, a 5,000-row table, or about 600 KB of paragraphs and lists with a 100-token budget now takes tens of milliseconds, not tens of seconds. The result is the same for `estimateTokenCount` and for any `countTokens` that never counts fewer tokens for a longer text. A counter that does can get a shorter cut than the longest one that fits, and the result still never exceeds `maxTokens`.
