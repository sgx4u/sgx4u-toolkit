# `parseHTMLFragment`

Builds a tree from HTML with a tolerant, non-recursive tree builder.

## Import

```ts
import { parseHTMLFragment } from "@sgx4u/string/html-parser";
```

## Signature

```ts
function parseHTMLFragment(value: string): HTMLFragmentType;
function parseHTMLFragment(
    options: ParseHTMLFragmentOptionsType,
): HTMLFragmentType;
function parseHTMLFragment(
    valueOrOptions: unknown,
): HTMLFragmentType | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The HTML source. Any string is accepted.

### `maximumDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `512`
- **Meaning:** The deepest node the tree may hold. An element counts itself and its element ancestors, and a text or comment node counts its element ancestors. A start tag that would go deeper is dropped, and its content joins the deepest open element. Must be an integer of at least 1.

## Examples

```ts
parseHTMLFragment('<ul><li>One<li><a href="/two">Two</a></ul>');
// {
//   type: "fragment",
//   children: [
//     { type: "element", name: "ul", attributes: [], children: [
//       { type: "element", name: "li", attributes: [], children: [{ type: "text", text: "One" }] },
//       { type: "element", name: "li", attributes: [], children: [
//         { type: "element", name: "a", attributes: [{ name: "href", value: "/two" }], children: [{ type: "text", text: "Two" }] },
//       ] },
//     ] },
//   ],
// }
```

```ts
parseHTMLFragment({ value: "<b><b>deep</b></b>", maximumDepth: 1 });
// { type: "fragment", children: [{ type: "element", name: "b", attributes: [], children: [{ type: "text", text: "deep" }] }] }
```

## Tree construction

Tokens come from [`tokenizeHTML`](../tokenize-html/tokenize-html.md). Nodes are plain objects: `{ type: "element", name, attributes, children }`, `{ type: "text", text }`, and `{ type: "comment", data }`. Adjacent text is merged into one node. Doctypes are dropped.

The open elements are an array, never the call stack, so any nesting depth is safe. These rules are applied:

- Void elements (`area`, `base`, `basefont`, `bgsound`, `br`, `col`, `embed`, `frame`, `hr`, `img`, `input`, `keygen`, `link`, `meta`, `param`, `source`, `track`, `wbr`) take no children. `/>` on any other element is ignored, as in HTML.
- A block start tag such as `div`, `ul`, `table`, a heading, or another `p` closes an open `p`, unless a `button`, `table`, `td`, `th`, `caption`, `template`, `object`, `applet`, `marquee`, or `html` is open nearer.
- `li` closes an open `li`, and `dd` or `dt` closes an open `dd` or `dt`, through elements such as `div` and `p` but not through other WHATWG special elements such as `ul` or `section`.
- `tr` closes an open `tr`, `td` or `th` closes an open cell, and `thead`, `tbody`, or `tfoot` closes an open section, each inside its nearest `table`.
- `option` closes an open `option`, and `optgroup` closes an open `option` and then an open `optgroup`, when they are the current element.
- Inside `ruby`, `rb` or `rtc` closes a current `rb`, `rt`, `rp`, or `rtc`, and `rt` or `rp` closes a current `rb`, `rt`, or `rp`.
- A heading closes a heading that is the current element.
- An end tag closes the nearest open element with its name and everything inside it. An end tag with no open element is ignored.

This is not the full WHATWG tree construction. There is no adoption agency algorithm, so `<b><i>a</b>c</i>` keeps `c` outside both. There is no foster parenting, so text in a `table` stays where it appears. There are no implied `html`, `head`, `body`, `tbody`, or `colgroup` elements, and insertion modes are not tracked. `</p>` and `</br>` with no open element are ignored instead of creating an element. SVG and MathML are parsed as ordinary elements, without namespaces or attribute case fixes, which is why `@sgx4u/sanitize` drops them.

## Edge cases

An empty string returns a fragment with no children. A start tag past `maximumDepth` is dropped and counted by name, so its end tag is consumed by it and does not close an ancestor with the same name. Those counts are cleared when the deepest open element closes. A void element past the depth is dropped without being counted.

The work is linear in the input length. The builder counts open elements by name, so an end tag or implied end tag for a name that is not open costs nothing, and any other check scans at most `maximumDepth` open elements.

A non-string value returns `undefined`. `maximumDepth` throws `TypeError` when it is present and is not a number, and `RangeError` when it is not an integer of at least 1. The option is checked even when `value` is not a string.

## Related

- [`tokenizeHTML`](../tokenize-html/tokenize-html.md) returns the tokens with offsets, without building a tree.
- [`stripHTMLTags`](../strip-html-tags/strip-html-tags.md) removes tags from text without parsing.
