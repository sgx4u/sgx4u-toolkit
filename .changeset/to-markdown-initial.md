---
"@sgx4u/to-markdown": minor
---

Summary: First release of @sgx4u/to-markdown, which converts HTML to Markdown without a DOM.

Added: `toMarkdown` converts HTML to Markdown synchronously on every runtime: headings, paragraphs, line breaks, rules, emphasis, strikethrough, inline code, links, images, lists, blockquotes, fenced code, definition lists, and GFM tables, and an `llm` preset that also removes page chrome, hidden content, empty links, and tracking images, with scripts, styles, and comments removed and text escaped only where it would become Markdown syntax, and an optional `maxTokens` budget that trims at a block, row, or sentence boundary and reports `{ markdown, truncated, omittedBlocks, estimatedTokens }`.

Added: `createMarkdownConverter` returns `toMarkdown` with the defaults for every option bound in, validated once when the converter is created.
