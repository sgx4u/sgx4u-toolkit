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

### `baseURL`

- **Type:** `string`
- **Required:** no
- **Default:** `undefined`, which keeps every URL as written
- **Meaning:** Absolute URL that relative `href` and `src` values are resolved against with `new URL(value, baseURL)`. A value the URL parser rejects is kept as written.

### `dropElements`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:** `[]`
- **Meaning:** More element names to remove with their content, such as `["nav", "footer"]`. ASCII letters are matched without regard to case. The always-removed elements below stay removed.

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
// { markdown: "[Docs](https://example.com/docs)" }

toMarkdown("<p>snake_case, 2 * 3, and # not a heading</p>");
// "snake_case, 2 * 3, and # not a heading"

toMarkdown(
    '<ul><li>One<ul><li>Nested</li></ul></li></ul><pre><code class="language-js">let x;</code></pre>',
);
// "- One\n  - Nested\n\n```js\nlet x;\n```"
````

## Edge cases

Every string is accepted, and malformed HTML never throws: the tolerant parser in `@sgx4u/string/html-parser` closes open elements, ignores stray end tags, and keeps nesting at 512 levels, so deeper content joins the deepest open element. Empty input, or HTML with no visible text, returns `""`. The result has no trailing newline. Character references are decoded, so `&lt;b&gt;` becomes the text `<b>`, escaped as `\<b>`.

`script`, `style`, `noscript`, `template`, `head`, `svg`, `math`, `iframe`, `object`, `embed`, `canvas`, and comments are always removed with their content. Whitespace collapses as a browser renders it, except inside `pre`. One `br` becomes a CommonMark hard line break (a backslash at the end of the line), and two or more become a paragraph break. A heading stays on one line. Elements this converter does not know become blocks when they are not inline elements, so a custom element such as `<my-card>` starts its own paragraph.

Text is escaped only where a character could start Markdown syntax in its position. Backticks and square brackets are always escaped. `*`, `_`, and `~` are left alone when whitespace is on both sides, and `_` also inside a word, so `snake_case` and `2 * 3` stay as they are while `a*b` becomes `a\*b`. A `<` is escaped only before a letter, `/`, `!`, or `?`, and an `&` only when it would read as a character reference. At the start of a line, text that would begin a heading, blockquote, list item, thematic break, setext underline, or table delimiter row is escaped. A trailing `#` run in a heading is escaped so it is not read as a closing sequence.

Links become `[text](url "title")`. Spaces and angle brackets in a URL are percent-encoded, a backslash is escaped so it keeps its meaning, and parentheses are escaped only when they are unbalanced. A link without `href` is its text, a link inside another link keeps only its text, and a link with no text stays as `[](url)`. Images become `![alt](src "title")`. An image without `src` is its alt text. Emphasis that is already open is not opened again, so `<b><strong>x</strong></b>` is `**x**`. Emphasis that ends with punctuation right before a letter, such as `<b>x.</b>y`, is not bold in CommonMark, which has no way to express it.

`pre` becomes a fenced code block. The language comes from a `language-x` or `lang-x` class on its only `code` child, or on the `pre`. The fence is longer than any backtick run inside the code. Blockquotes prefix each line with `> `. Lists nest by indenting under the marker. `ol start` is kept when it has at most nine digits, as CommonMark requires, and is 1 otherwise, and numbering stops at 999999999. A list is loose, with blank lines between items, only when an item holds a block other than a nested list after its first block. Content placed directly inside a list, outside any `li`, joins the item before it. Two lists of the same kind in a row would read as one list in CommonMark, so the second uses `*` instead of `-`, or `)` instead of `.`. A definition list becomes a bold term and `: description` lines, the form Pandoc and PHP Markdown Extra read. Tables are not converted to GFM tables yet: each row becomes one line of cell text.

A first argument that is neither a string nor an options object throws `TypeError`. With an options object, a non-string `html`, a non-string `baseURL`, a `dropElements` that is not an array, or an entry that is not a string throws `TypeError`, and a `baseURL` that is not an absolute URL throws `RangeError`. Each message names the option path and the received value. An option set to `undefined` uses its default.
