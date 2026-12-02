# `sanitizeHTML`

Returns HTML with everything outside the default allowlist removed.

> **Not yet audited.** Do not use it to protect production systems until an outside security audit of this package and of `@sgx4u/string/html-parser` is complete.

## Import

```ts
import { createSanitizer, sanitizeHTML } from "@sgx4u/sanitize";
```

## Signature

```ts
function sanitizeHTML(html: string): string;

// The same function, with the sanitizer's own config.
createSanitizer(config).sanitizeHTML(html: string): string;
```

## Parameters

### `html`

- **Type:** `string`
- **Required:** yes
- **Meaning:** Untrusted HTML, read as a fragment with `parseHTMLFragment`. The root function uses `defaultSanitizerConfig`. The method on a sanitizer uses that sanitizer's resolved `config`.

## Examples

```ts
sanitizeHTML('<p onclick="x()">Hi<script>alert(1)</script></p>');
// "<p>Hi</p>"
```

```ts
sanitizeHTML('<a href="javascript:alert(1)" title="t">x</a>');
// '<a title="t">x</a>'
```

```ts
sanitizeHTML("<b title='a\"b'>1 < 2</b>");
// '<b title="a&quot;b">1 &lt; 2</b>'
```

## How the output is written

The input is parsed into a tree and the output is written from that tree. The input is never echoed. Element and attribute names are lowercase. Every attribute value is double-quoted and escaped, every non-void element gets an end tag, void elements such as `br` and `img` get none, and text is escaped. U+0000 and lone surrogates in text and attribute values are written as U+FFFD, so the output is well-formed Unicode: a raw NUL would fail a PostgreSQL `text` insert, and a lone surrogate would fail a strict UTF-8 encoder. Because the output is written this way, `sanitizeHTML(sanitizeHTML(x))` equals `sanitizeHTML(x)`.

When a pass unwraps an element, the output is parsed and sanitized once more, and that second pass is the last. Unwrapping moves children to a new parent, and the parser may close or split them there: an `li` that lands inside another `li` becomes its sibling, and a `div` inside a `p` closes the `p`. Re-reading the output lets the parser decide, so no list of such cases is needed. Teaching the serializer those pairs would copy the parser's close rules and miss any pair we forgot.

The first walk already unwraps every matching element in the tree, so two parse-and-write passes are enough, and the work stays linear in the input length. The last pass does not unwrap. If an unwrapped element or a nested `a` were still in the tree, it would be dropped with its subtree. That fail-closed rule is the bound: a crafted input cannot turn the loop into one pass per element and quadratic work. Dropping a subtree or an attribute never needs another pass, because it cannot change how the rest parses. If the first pass unwraps nothing, there is no second pass.

This bound was added in a review follow-up. On the uncapped loop, every adversarial input tried already stopped after two passes, including deep `li`/`ul`/`section` chains, nested links, and wide repeating blocks, at about 10k, 100k, and 1M characters. The slowest 1M-character case, a wide `<dt>`/`<dd>` list with unwrapped `div`, took 260 ms for two passes (input and output both about 1M characters, measured on the development box). After the bound the same inputs still use two passes and similar time (the same slowest case took 318 ms; wall-clock varies between runs), because the bound matches what the loop already did.

## Custom configs

`createSanitizer(config).sanitizeHTML` reads the resolved `config` directly: `elements` and their attributes, the global `attributes`, `removeElements` and `removeAttributes`, `replaceWithChildrenElements`, `comments`, `dataAttributes`, and `allowedURLSchemes`. The fields are described in [`createSanitizer`](../create-sanitizer/create-sanitizer.md). A config cannot widen the hard limits, because `createSanitizer` rejects `script`, `style`, event handlers, and `javascript:` before any HTML is read.

```ts
const docs = createSanitizer({
    elements: ["p", "h2", { name: "a", attributes: ["href"] }],
    attributes: ["id"],
    replaceWithChildrenElements: ["div", "span"],
    allowedURLSchemes: ["https", "tel"],
});
docs.sanitizeHTML(
    '<div><h2 id="intro">Hi</h2><p id="cookie">Call <a href="tel:+15550100">us</a></p></div>',
);
// '<h2 id="user-content-intro">Hi</h2><p id="user-content-cookie">Call <a href="tel:+15550100">us</a></p>'
```

## Edge cases

An element that is not allowed is dropped with everything inside it. That includes unknown and custom elements and the always-removed list: `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, `html`, `head`, `body`, `fencedframe`, `portal`, `template`, `noscript`, `textarea`, `title`, `form`, and the rest. A config that names one of those in `elements` or `replaceWithChildrenElements` throws `RangeError`, rather than dropping them only at sanitize time, so a mistaken allowlist is visible when the sanitizer is created. The raw text inside `script`, `style`, `textarea`, `title`, `xmp`, and `noscript` is never parsed as markup, so it goes with the element. `plaintext` swallows the rest of the input. An element listed in `replaceWithChildrenElements` is replaced by its children.

An `a` inside a kept `a` is replaced by its children. A browser would close the outer link at the inner one, so keeping both would give a different tree in the browser than here.

An attribute is kept only when the element's allowlist names it. Event handlers, `style`, and `srcdoc` can never be on that list. `id` and `name` are off by default. When the config allows them, the written value is prefixed with `user-content-` (`idPrefix`, default `"user-content-"`), which is what GitHub writes on heading ids. A value that already starts with the prefix is left unchanged, so sanitizing twice does not double it. The clobbering denylist still runs on the final value, so a custom prefix that produces a built-in name such as `onclick` is dropped, and so is a built-in name when `idPrefix` is `false`. The denylist is the members of `window`, `document`, and a `<form>` element, the interfaces they inherit, `Object.prototype`, and a documented extra list of Chromium names that are not in the IDL. Matching is exact and case-sensitive. The prefix, not the list, is what stops a value such as `config` from shadowing a page global. Set `idPrefix: false` only when you need the unprefixed names and accept that risk.

When the prefix is on and `id` or `name` is allowed, same-document fragment hrefs (`#intro`, not `https://example.com/#intro` and not `#` alone), `usemap` hashes, `for`, `headers`, and the ARIA IDREF attributes (`aria-labelledby`, `aria-describedby`, and the rest of that list) are rewritten with the same prefix, so a `label for="intro"` still points at the prefixed id. Hash routes (`#/route`) and text fragments (`#:~:text=`) are left unchanged, so a hash router or a text fragment keeps working. A fragment with leading whitespace, such as `  #x`, is also left unchanged. `form` and `list` are not rewritten: the elements that carry them (`input`, `button`, `select`, `textarea`, `output`) are always removed. Other id-pointing attributes such as `itemref`, `anchor`, `popovertarget`, `commandfor`, and `interestfor` are also left as written, so they can still point at a host-page id. Rewriting a long IDREF list grows the output by the prefix on every token; that is linear, but on a very large `aria-labelledby` it is slower than the other paths, which is one more reason callers should cap input size. Fragment hrefs are left alone when `id` and `name` are not allowed, so a link can still point at an id on the host page.

A custom `idPrefix` must start with a letter, contain only ASCII letters, digits, hyphens, and underscores, end with a hyphen or underscore, and be well-formed with no control characters. Ending with a hyphen or underscore stops a short prefix such as `"co"` from leaving `id="config"` unprefixed. An empty or invalid string throws `RangeError`; a non-string throws `TypeError`. `false` turns the prefix off.

`data-*` attributes are kept only when `dataAttributes` is `true` and the name is `data-` followed by lowercase ASCII letters, digits, `.`, `_`, or `-`.

URL attributes keep a value only when it is relative or its scheme is in `allowedURLSchemes`. The list is fixed: `href`, `src`, `cite`, `srcset`, `ping`, `background`, `lowsrc`, `longdesc`, and the other URL-bearing names in HTML, including obsolete and vendor ones such as `dynsrc` and `manifest`. Callers cannot add or remove names. The scheme is read the way a browser reads it: entities are already decoded, leading control characters and spaces are skipped, and tabs and newlines are ignored. A rejected URL drops the attribute, not the element. Only `javascript`, `vbscript`, and `data` are refused as schemes. `blob`, `file`, and `jar` are accepted if listed. A `blob:` URL the app creates from user content can host attacker HTML at the app's own origin, and `file:` can point at local files, so only allow those schemes when the app has a reason to.

`srcset` and `imagesrcset` are split on ASCII whitespace and commas, and every non-empty piece is checked as a URL, including the ones the HTML standard reads as descriptors. That catches a candidate that starts immediately after a comma, such as `a.png 1x,javascript:x 2x`, which Chromium loads and a whitespace-only split would miss. It also drops a value when a piece after a comma looks like a scheme, such as `a.png,data:x`. That is the fail-closed trade-off: the kept value is still the author's own string or nothing. `ping`, `archive`, and `itemtype` are split on ASCII whitespace, so `https://ok.example/ javascript:x` is two URLs and is dropped. If any piece is rejected, the whole attribute is dropped. Keeping the other candidates would mean writing a new value.

When `target` is kept, the element also gets `rel="noopener noreferrer"`, even if `rel` is not on the allowlist. Named targets do not imply `noopener` in the browser, so without those tokens a click can set `window.opener` on the opened page. If `rel` is allowed and already present, its tokens are kept and `noopener` and `noreferrer` are appended when they are missing, compared ASCII-case-insensitively. If `rel` is not allowed, any author `rel` is dropped and only those two tokens are written.

Comments are dropped unless `comments` is `true`. A kept comment is still dropped when its data could end the comment early or open another one. Doctypes and processing instructions are always dropped. `<![CDATA[` outside SVG or MathML is a bogus comment, as in a browser. A kept comment can contain text such as `<script>…</script>` or `</textarea>`, which is only a problem if the output is then embedded inside a raw-text element. Legacy IE 5 to 9 would also execute a kept `<!--[if IE]>` conditional comment.

The parser has no adoption agency, foster parenting, implied `tbody`, or the SVG and MathML breakout rules a browser uses. A browser may re-nest the output, for example by moving text that sits directly inside a `table` to before it, implying a `tbody`, or treating `<image>` as `img`. Safety comes from the output grammar: every node is already allowed and escaped, so a different tree can change layout, not what runs. A newline right after `<pre>` is kept; a browser drops it on the input and the output alike. A parse5 differential test walks sanitized output through parse5 (a devDependency, not a runtime one) and checks that the tree has no disallowed elements, attributes, or URL schemes, that sanitizing the output again leaves it unchanged, and that sanitizing parse5's serialization stays safe. Input-side trees may still differ.

Serve the output as UTF-8 with an explicit charset. Fullwidth characters such as `＜` and UTF-7 sequences such as `+ADw-script+AD4-` are kept as text. No current browser parses those as markup when the page is UTF-8, but a later NFKC or NFKD step can turn fullwidth delimiters into real `<` and `>`, and a client that still sniffed UTF-7 could treat `+ADw-` as `<`. Do not Unicode-normalize the output after sanitizing.

Elements nested deeper than 512 levels are dropped, including their text, as `parseHTMLFragment` does. There is no input size cap; callers should cap the input, for example at 1 MB. A non-string `html` throws `TypeError`. An empty string returns an empty string.
