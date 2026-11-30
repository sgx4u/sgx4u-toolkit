# `tokenizeHTML`

Splits HTML into tokens by the WHATWG tokenizer states.

## Import

```ts
import { tokenizeHTML } from "@sgx4u/string/html-parser";
```

## Signature

```ts
function tokenizeHTML(value: string): Generator<HTMLTokenType, void, undefined>;
function tokenizeHTML(
    value: unknown,
): Generator<HTMLTokenType, void, undefined> | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The HTML source. Any string is accepted. It is read lazily, one token per generator step.

## Examples

```ts
[...tokenizeHTML('<a href="?x=1&amp;y=2">Hi</a>')];
// [
//   { type: "start-tag", name: "a", attributes: [{ name: "href", value: "?x=1&y=2" }], selfClosing: false, start: 0, end: 23 },
//   { type: "text", text: "Hi", start: 23, end: 25 },
//   { type: "end-tag", name: "a", start: 25, end: 29 },
// ]
```

```ts
[...tokenizeHTML("<script>a</b></script>")].map((token) => token.type);
// ["start-tag", "text", "end-tag"]
```

## Token types

- `start-tag`: `name` with ASCII letters lowercased, `attributes` in source order with values decoded, and `selfClosing` for `/>`. A repeated attribute name keeps only its first occurrence, as browsers do.
- `end-tag`: `name`. Attributes and `/>` on an end tag are read and dropped.
- `text`: `text`. Adjacent text in the data state is one token.
- `comment`: `data`, for a real comment or a bogus comment.
- `doctype`: only the offsets.

`start` and `end` are UTF-16 indexes into the input, with `end` exclusive, so `value.slice(token.start, token.end)` is the source of the token.

## Specification coverage

The tokenizer follows the [WHATWG tokenization states](https://html.spec.whatwg.org/multipage/parsing.html#tokenization) for: data; tag open; end tag open; tag name; before, in, and after attribute name; before attribute value; double-quoted, single-quoted, and unquoted attribute value; after attribute value; self-closing start tag; markup declaration open; every comment state, including `<!-->`, `<!--->`, and `--!>`; bogus comment for `<?`, `</` followed by a character that is not a letter, and `<!` that is not a comment or doctype; RCDATA, RAWTEXT, script data with its escaped and double escaped states, and PLAINTEXT; and the end of input in each of them.

The tokenizer itself switches content models after a start tag, because this package has no full tree construction to do it: `title` and `textarea` read RCDATA; `style`, `xmp`, `iframe`, `noembed`, `noframes`, and `noscript` read RAWTEXT (scripting is treated as enabled); `script` reads script data; and `plaintext` reads the rest of the input as text. A browser does not switch inside SVG or MathML. Here `<svg><style>` also reads RAWTEXT.

`<![CDATA[` is a bogus comment, as it is outside foreign content. The doctype states are reduced to finding the first `>`, which is where each of them ends the token. The comment less-than-sign states only report nested-comment parse errors and do not change the data, so they are not tracked.

Character references are decoded with the same codec as `unescapeHTMLEntities` at the `html5` level, including legacy names without `;`. In an attribute value, a legacy name without `;` followed by `=` or an ASCII letter or digit stays as text, so `?a=1&copy=2` keeps `&copy`. Numeric references follow the [numeric character reference end state](https://html.spec.whatwg.org/multipage/parsing.html#numeric-character-reference-end-state): `&#0;`, a surrogate, or a value above `U+10FFFF` becomes `U+FFFD`, and `&#128;` through `&#159;` are remapped to their Windows-1252 characters, so `&#x80;` is `€`. The five code points Windows-1252 leaves unmapped, such as `&#x81;`, stay as they are, as do noncharacters and other controls. Two references to the halves of a surrogate pair become two `U+FFFD`, so decoded text never contains a lone surrogate.

## Edge cases

Markup the specification drops produces no token: `</>`, and a tag cut off by the end of the input, such as `<a href="x`. A lone `<` or `</` at the end, or `<` that is not followed by a letter, `!`, `/`, or `?`, is text. A comment or doctype cut off by the end of the input is still returned, ending at the input length. Text in two parts around a dropped `</>` comes back as two text tokens.

`U+0000` becomes `U+FFFD` in tag and attribute names, attribute values, comments, RCDATA, RAWTEXT, script data, and PLAINTEXT. In the data state it is kept. Input stream preprocessing is not applied, so `\r\n` and `\r` stay in text. A carriage return is still whitespace between attributes.

The time is linear in the input length, including 100k unclosed tags, a 1 MB attribute value, and 100k `<!--`. A non-string returns `undefined`.

## Related

- [`parseHTMLFragment`](../parse-html-fragment/parse-html-fragment.md) builds a tree from these tokens.
- [`unescapeHTMLEntities`](../unescape-html-entities/unescape-html-entities.md) decodes references in text that is not HTML markup.
- [`stripHTMLTags`](../strip-html-tags/strip-html-tags.md) removes tags with a simpler scan.
