---
"@sgx4u/to-markdown": minor
---

Summary: First release of @sgx4u/to-markdown, which converts HTML to Markdown without a DOM.

Added: `toMarkdown` converts HTML to Markdown synchronously on every runtime: headings, paragraphs, line breaks, rules, emphasis, strikethrough, inline code, links, images, lists, blockquotes, fenced code, definition lists, and GFM tables, and an `llm` preset that also removes page chrome, hidden content, empty links, and tracking images, with scripts, styles, and comments removed and text escaped only where it would become Markdown syntax, and an optional `maxTokens` budget that trims at a block, row, or sentence boundary and reports `{ markdown, truncated, omittedBlocks, estimatedTokens }`.

Added: `createMarkdownConverter` returns `toMarkdown` with the defaults for every option bound in, validated once when the converter is created.

Fixed: `toMarkdown` and `createMarkdownConverter` write neighbouring marks of one kind as one run. `<b>a</b><b>b</b>` was `**a****b**`, which CommonMark reads as one bold run with four literal asterisks. It is now `**ab**`, and the same holds for `strong`, `em`, `i`, `del`, `s`, `strike`, and the code elements.

Fixed: `toMarkdown` and `createMarkdownConverter` keep a no-break space or any other Unicode space at the edge of formatted text outside the delimiters. `<strong>Note:&nbsp;</strong>text` was `**Note: **text`, which is not bold. Formatting around text with no letter or digit, such as `<b>:</b>`, is left out, and bold, italic, strikethrough, and links no longer span a paragraph break, which left their delimiters as literal text.

Fixed: `toMarkdown` and `createMarkdownConverter` escape a line of dashes of any length, and a backslash before whitespace. `<br>` followed by `--` turned the paragraph into a heading, a `--` list item read as a thematic break, a rule as the first thing in a `-` list item did too, and `Hi!<a href="/x">there</a>` became an image.

Fixed: `toMarkdown` and `createMarkdownConverter` remove a paragraph, heading, or term that holds only no-break spaces or zero-width characters. `<p>&nbsp;</p>` left a block with an invisible character in it.

Changed: `toMarkdown` and `createMarkdownConverter` now take `baseUrl` instead of `baseURL`. Internal identifiers such as `applyLlmPreset` follow the same ordinary-word rule. Names imported from `@sgx4u/string`, such as `parseHTMLFragment` and `HTMLNodeType`, are unchanged.
