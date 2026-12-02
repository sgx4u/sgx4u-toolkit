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

The input is parsed into a tree and the output is written from that tree. The input is never echoed. Element and attribute names are lowercase. Every attribute value is double-quoted and escaped, every non-void element gets an end tag, void elements such as `br` and `img` get none, and text is escaped. Because the output is written this way, `sanitizeHTML(sanitizeHTML(x))` equals `sanitizeHTML(x)`.

When a pass unwraps an element, the output is parsed and sanitized again, until a pass unwraps nothing. Unwrapping moves children to a new parent, and the parser may close or split them there: an `li` that lands inside another `li` becomes its sibling, and a `div` inside a `p` closes the `p`. Re-reading the output lets the parser decide, so no list of such cases is needed. The loop ends because a pass that unwraps removes at least one element and parsing never adds one. Dropping elements or attributes does not need another pass, because it cannot change how the rest parses.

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
// '<h2 id="intro">Hi</h2><p>Call <a href="tel:+15550100">us</a></p>'
```

## Edge cases

An element that is not allowed is dropped with everything inside it. That includes unknown and custom elements and the always-removed list: `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, `template`, `noscript`, `textarea`, `title`, `form`, and the rest. The raw text inside `script`, `style`, `textarea`, `title`, `xmp`, and `noscript` is never parsed as markup, so it goes with the element. `plaintext` swallows the rest of the input. An element listed in `replaceWithChildrenElements` is replaced by its children.

An `a` inside a kept `a` is replaced by its children. A browser would close the outer link at the inner one, so keeping both would give a different tree in the browser than here.

An attribute is kept only when the element's allowlist names it. Event handlers, `style`, and `srcdoc` can never be on that list. `id` and `name` are off by default. When the config allows them, the attribute is dropped, and the element kept, if its decoded value is a name that would clobber a built-in property: any member of `window`, `document`, or a `<form>` element, the interfaces they inherit from, and `Object.prototype` (`cookie`, `location`, `getElementById`, `submit`, `attributes`, `onclick`, `constructor`, `__proto__`, and about 650 more). Matching is exact and case-sensitive, as named lookup is, so `Cookie` and `cookie2` are kept. A page's own globals are unknown here and can still be clobbered. `data-*` attributes are kept only when `dataAttributes` is `true` and the name is `data-` followed by lowercase ASCII letters, digits, `.`, `_`, or `-`.

URL attributes (`href`, `src`, `cite`, `srcset`, and the rest of the URL list) keep a value only when it is relative or its scheme is in `allowedURLSchemes`. The scheme is read the way a browser reads it: entities are already decoded, leading control characters and spaces are skipped, and tabs and newlines are ignored. A rejected URL drops the attribute, not the element.

`srcset` is split into candidate URLs with the HTML standard's algorithm, so a comma inside a URL or inside parenthesised descriptors does not start a new candidate. If any candidate is rejected, the whole `srcset` attribute is dropped. Keeping the other candidates would mean writing a new value; dropping the attribute keeps the author's own string or nothing.

Comments are dropped unless `comments` is `true`. A kept comment is still dropped when its data could end the comment early or open another one. Doctypes and processing instructions are always dropped. `<![CDATA[` outside SVG or MathML is a bogus comment, as in a browser.

The parser has no adoption agency and no foster parenting. A browser may re-nest the output, for example by moving text that sits directly inside a `table` to before it. Every node in the output is already allowed and escaped, so this changes layout and not what runs. A newline right after `<pre>` is kept; a browser drops it on the input and the output alike.

Elements nested deeper than 512 levels are flattened into the deepest one, as `parseHTMLFragment` does. A non-string `html` throws `TypeError`. An empty string returns an empty string.
