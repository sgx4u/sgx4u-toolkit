# `toMarkdown`

Converts HTML to Markdown without a DOM.

## Import

```ts
import { toMarkdown } from "@sgx4u/to-markdown";
```

## Signature

```ts
function toMarkdown(html: string): string;
function toMarkdown(
    toMarkdownArguments: ToMarkdownArgumentsType,
): ToMarkdownResultType;
```

## Parameters

### `html`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The HTML to convert: a whole document or a fragment. Pass the string directly, or as the `html` field of an options object.

### `preset`

- **Type:** `"default" | "llm"`
- **Required:** no
- **Default:** `"default"`
- **Meaning:** Which elements to leave out. `"default"` keeps every readable element. `"llm"` also removes page chrome, hidden content, empty links, and tracking images, so a prompt holds what the page says; the rules are in Edge cases. Any other string throws `RangeError`, and a value that is not a string throws `TypeError`.

### `baseURL`

- **Type:** `string`
- **Required:** no
- **Default:** `undefined`, which keeps every URL as written
- **Meaning:** Absolute URL that relative `href` and `src` values are resolved against with `new URL(value, baseURL)`. A value the URL parser rejects is kept as written.

### `dropElements`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:** `[]`
- **Meaning:** More element names to remove with their content, such as `["nav", "footer"]`. ASCII letters are matched without regard to case. The always-removed elements below stay removed, and the `llm` preset's removals stay in place too.

### `maxTokens`

- **Type:** `number`
- **Required:** no
- **Default:** `undefined`, which keeps the whole document
- **Meaning:** Hard ceiling for the returned Markdown, marker included. Blocks are kept in order, and the first block that does not fit is cut once: a paragraph, list item, or quote at a sentence end, a table between rows with its header kept, and a fenced code block between lines, which then gets its closing fence. Nothing after that block is kept, and the output does not end on a heading. Sentence ends are found with the `"en"` locale. Must be a positive integer, or `RangeError` is thrown. Trimming comes from `truncateMarkdownToTokens` in `@sgx4u/chunk`.

### `countTokens`

- **Type:** `(text: string) => number`
- **Required:** no
- **Default:** `estimateTokenCount` from `@sgx4u/chunk`
- **Meaning:** Counts tokens for the budget, the marker, and `estimatedTokens`. Pass a real tokenizer for exact limits. It must return a non-negative finite number, or `RangeError` is thrown. A value that is not a function throws `TypeError`. It is also used for `estimatedTokens` when no `maxTokens` is set.

### `truncationMarker`

- **Type:** `((omitted: { blocks: number; tokens: number }) => string) | null`
- **Required:** no
- **Default:** `` (omitted) => `<!-- truncated: ${omitted.blocks} blocks, ~${omitted.tokens} tokens omitted -->` ``
- **Meaning:** Builds the one marker appended when `maxTokens` cuts the document. `null` appends nothing. The marker counts toward `maxTokens`, so a marker that cannot fit throws `RangeError`; with the default marker that needs a `maxTokens` of about 13 or more. Anything else that is not a function or `null` throws `TypeError`.

### `minimumCodeLines`

- **Type:** `number`
- **Required:** no
- **Default:** `3`
- **Meaning:** Code lines a cut fenced block must keep, besides the opening and closing fence. A block with fewer lines, or one that cannot keep this many, is dropped whole. Must be a positive integer, or `RangeError` is thrown.

## Result

The options-object form returns `{ markdown, truncated, omittedBlocks, estimatedTokens }`.

- `markdown` is the converted text.
- `truncated` is `true` when `maxTokens` cut the document, and `false` otherwise.
- `omittedBlocks` is the number of blocks that were not kept in full. It is `0` exactly when `truncated` is `false`.
- `estimatedTokens` is `countTokens` of `markdown`. With `maxTokens` set it is never more than `maxTokens`.

The string form returns only the Markdown, cut to the budget when a budget was configured by `createMarkdownConverter`.

## Examples

````ts
toMarkdown("<h1>Hi</h1><p>A <b>bold</b> move.</p>");
// "# Hi\n\nA **bold** move."

toMarkdown(
    '<p>See <a href="/a" title="A">this</a> and <code>x = 1</code>.<br><img src="i.png" alt="Logo"></p>',
);
// 'See [this](/a "A") and `x = 1`.\\\n![Logo](i.png)'

toMarkdown({
    html: '<nav>Menu</nav><a href="/docs">Docs</a>',
    baseURL: "https://example.com/",
    dropElements: ["nav"],
});
// { markdown: "[Docs](https://example.com/docs)", truncated: false, omittedBlocks: 0, estimatedTokens: 8 }

toMarkdown("<p>snake_case, 2 * 3, and # not a heading</p>");
// "snake_case, 2 * 3, and # not a heading"

toMarkdown(
    '<ul><li>One<ul><li>Nested</li></ul></li></ul><pre><code class="language-js">let x;</code></pre>',
);
// "- One\n  - Nested\n\n```js\nlet x;\n```"

toMarkdown(
    '<table><tr><th align="right">Item</th><th>Note</th></tr><tr><td>A|B</td><td><b>new</b></td></tr></table>',
);
// "| Item | Note |\n| --: | --- |\n| A\\|B | **new** |"

toMarkdown({
    html: '<nav>Menu</nav><p>Hi <a href="javascript:void(0)">there</a>.</p><footer>© Acme</footer>',
    preset: "llm",
});
// { markdown: "Hi there.", truncated: false, omittedBlocks: 0, estimatedTokens: 3 }

toMarkdown({
    html: `<h1>Guide</h1>${"<p>Some long paragraph of text.</p>".repeat(50)}`,
    maxTokens: 60,
});
// {
//     markdown: "# Guide\n\nSome long paragraph of text.\n\n…five more…\n\n<!-- truncated: 44 blocks, ~330 tokens omitted -->",
//     truncated: true,
//     omittedBlocks: 44,
//     estimatedTokens: 60,
// }
````

## Edge cases

Every string is accepted, and malformed HTML never throws: the tolerant parser in `@sgx4u/string/html-parser` closes open elements, ignores stray end tags, and keeps nesting at 512 levels, so deeper content joins the deepest open element. Empty input, or HTML with no visible text, returns `""`. The result has no trailing newline. Character references are decoded, so `&lt;b&gt;` becomes the text `<b>`, escaped as `\<b>`.

`script`, `style`, `noscript`, `template`, `head`, `svg`, `math`, `iframe`, `object`, `embed`, `canvas`, and comments are always removed with their content. Whitespace collapses as a browser renders it, except inside `pre`. A paragraph, heading, or term that shows nothing, because it holds only spaces, no-break spaces, or zero-width characters, is removed, so `<p>&nbsp;</p>` leaves nothing. One `br` becomes a CommonMark hard line break (a backslash at the end of the line), and two or more become a paragraph break. A heading stays on one line. Elements this converter does not know become blocks when they are not inline elements, so a custom element such as `<my-card>` starts its own paragraph.

Text is escaped only where a character could start Markdown syntax in its position. Backticks and square brackets are always escaped. `*`, `_`, and `~` are left alone when whitespace is on both sides, and `_` also inside a word, so `snake_case` and `2 * 3` stay as they are while `a*b` becomes `a\*b`. A `<` is escaped only before a letter, `/`, `!`, or `?`, and an `&` only when it would read as a character reference. A backslash is escaped when it is followed by punctuation, whitespace, or nothing. At the start of a line, text that would begin a heading, blockquote, list item, thematic break, setext underline (a line of dashes of any length, or of equals signs), or table delimiter row is escaped. A `!` right before a link is escaped, so `Hi!<a href="/x">there</a>` stays a link and does not become an image. A trailing `#` run in a heading is escaped so it is not read as a closing sequence.

Links become `[text](url "title")`. Spaces and angle brackets in a URL are percent-encoded, a backslash is escaped so it keeps its meaning, and parentheses are escaped only when they are unbalanced. A link without `href` is its text, a link inside another link keeps only its text, and a link with no text stays as `[](url)`. Images become `![alt](src "title")`. An image without `src` is its alt text. Emphasis that is already open is not opened again, so `<b><strong>x</strong></b>` is `**x**`. Neighbouring elements of one mark are written as one run, because `**a****b**` is not two bold runs in CommonMark: `<b>a</b><b>b</b>` is `**ab**`, and `b` joins `strong`, `i` joins `em`, `del`, `s`, and `strike` join each other, and the code elements (`code`, `kbd`, `samp`, `tt`, and an inline `pre`) join each other. A comment or a removed element between them does not separate them, and text does. A space of any kind at the edge of formatted text, including a no-break space, stays outside the delimiters, so `<b>Note:&nbsp;</b>x` is `**Note:**` followed by the space and `x`. Formatting around text with no letter or digit, such as `<b>:</b>`, is left out, because it carries nothing and its delimiters could not close next to a letter. Emphasis and links do not span a paragraph break, so `<b>a<br><br>b</b>` is `**a**`, a blank line, and `**b**`. Emphasis that ends with punctuation right before a letter, such as `<b>x.</b>y`, is not bold in CommonMark, which has no way to express it.

`pre` becomes a fenced code block. The language comes from a `language-x` or `lang-x` class on its only `code` child, or on the `pre`. The fence is longer than any backtick run inside the code. Blockquotes prefix each line with `> `. Lists nest by indenting under the marker. `ol start` is kept when it has at most nine digits, as CommonMark requires, and is 1 otherwise, and numbering stops at 999999999. A list is loose, with blank lines between items, only when an item holds a block other than a nested list after its first block. Content placed directly inside a list, outside any `li`, joins the item before it. Two lists of the same kind in a row would read as one list in CommonMark, so the second uses `*` instead of `-`, or `)` instead of `.`. An item in a `-` list that starts with `<hr>` is written with `***`, because `- ---` is a thematic break and not an item. A definition list becomes a bold term and `: description` lines, the form Pandoc and PHP Markdown Extra read. A `table` becomes a GFM pipe table; see the next paragraph for how rows, cells, and spans are read.

A table is written as a GFM pipe table. GFM requires a header row, so the header is the first row of `thead` when there is one and otherwise the first row, whether or not it has `th` cells. Rows are read in display order (`thead`, then the body, then `tfoot`), and a second `thead` row is an ordinary row. Cells written without a `tr` form a row. A table with no text, or no cells, is removed. A column is aligned from the first cell in it that has a `text-align` of `left`, `right`, or `center` in its `style`, or an `align` attribute (`middle` counts as `center`); `style` wins, and other values are ignored. A cell is always one line: paragraphs, list items, and other blocks in it are joined with spaces, a `br` becomes a space, and `pre` becomes a code span, while bold, italic, code, links, and images stay. Every `|` in a cell is written as `\|`, inside code spans and link destinations too, which is how GFM keeps a pipe from ending the cell. A body row with fewer cells than the header is written short and GFM fills it in, and a header shorter than the widest row is padded with empty cells so that no cell is cut off. Nested tables are flattened into the cell as text.

Spans are not representable in a pipe table, so they are laid out to keep every cell in its own column. A cell with `colspan` is followed by empty cells, and a cell with `rowspan` leaves an empty cell in each row below it; `rowspan="0"` reaches the end of its section (`thead`, `tbody`, or `tfoot`), and a span never reaches into another section. If honoring the spans would write more than four times as many cells as the HTML has, plus 64, which only hostile input does, all spans are ignored and each cell takes one column. Text inside a table that is not in a cell, such as a `caption` or stray text, is written as its own paragraph before the table, which is where a browser shows it.

The `llm` preset removes more, so that only what the page says reaches a prompt. It removes `nav`, `aside`, `form`, `button`, and `dialog` with their content, any element with the `hidden` attribute or `aria-hidden="true"`, and any element whose `role` includes `navigation`, `banner`, `contentinfo`, or `complementary`. A `header` or `footer` is removed only when it is not inside `article`, `aside`, `blockquote`, `figure`, `main`, `nav`, or `section`, because inside those it holds a title, a byline, or a quote's source, and removing it would delete content. A link with no visible text or image, such as an icon-only link whose icon was removed, is removed, and so is a list item that is left with nothing. A link whose `href` starts with `javascript:`, `vbscript:`, or `data:` keeps its text without the link; browsers ignore leading control characters and spaces and any tab or newline in a scheme, so `java<tab>script:` is caught too. An `img` that is 1×1 (or 0×0) by its `width` and `height` attributes, or by `width` and `height` in `style`, is removed as a tracking pixel, and an `img` with a `data:` source keeps only its alt text. The checks run after `dropElements`, so a link whose only content you dropped is removed as well. Whitespace is collapsed the same way in both presets.

A first argument that is neither a string nor an options object throws `TypeError`. With an options object, a non-string `html`, a non-string `preset`, a non-string `baseURL`, a `dropElements` that is not an array, or an entry that is not a string throws `TypeError`, a `countTokens` that is not a function or a `truncationMarker` that is not a function or `null` also throws `TypeError`, and a `baseURL` that is not an absolute URL throws `RangeError`, as do a `maxTokens` or `minimumCodeLines` that is not a positive integer and a `countTokens` that returns anything but a non-negative finite number. Each message names the option path and the received value. An option set to `undefined` uses its default.

`maxTokens`, `countTokens`, `truncationMarker`, and `minimumCodeLines` are checked on every call, even when the HTML fits. Text cut by `maxTokens` has no trailing blank lines. When nothing fits and the marker is `null`, the result is `""` with `truncated` set. A custom `truncationMarker` that returns something other than a string throws `TypeError`.
