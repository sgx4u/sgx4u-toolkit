# `getHTMLAttributeURLScheme`

Returns the lowercase scheme of an HTML attribute URL, the way a browser reads it, or `undefined` when the URL has no scheme.

## Import

```ts
import { getHTMLAttributeURLScheme } from "@sgx4u/string/html-parser";
```

## Signature

```ts
function getHTMLAttributeURLScheme(value: string): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The attribute value as a parser returns it, for example `href`, `src`, or one candidate of a `srcset`. Character references in it are already decoded.

## Examples

```ts
getHTMLAttributeURLScheme("https://example.com/a");
// "https"
```

```ts
getHTMLAttributeURLScheme("\u0000 JAVA\tSCRIPT:alert(1)");
// "javascript"
```

```ts
getHTMLAttributeURLScheme("//host/path");
// undefined
```

```ts
getHTMLAttributeURLScheme("a/b:c");
// undefined
```

A sanitizer that allows `http`, `https`, `mailto`, and relative URLs:

```ts
const scheme = getHTMLAttributeURLScheme(value);
const isAllowed =
    scheme === undefined || ["http", "https", "mailto"].includes(scheme);
```

## How the scheme is read

A browser does two things to a URL before it looks for a scheme, and this function does both. It ignores every leading C0 control character and space, `U+0000` through `U+0020`. It removes every tab, line feed, and carriage return wherever they appear. That is why `java\tscript:` and `\u0000javascript:` are both `javascript:`. Trailing characters are not read, because they cannot change the scheme.

The scheme is an ASCII letter followed by ASCII letters, digits, `+`, `-`, or `.`, and it ends at the first `:`. Only ASCII counts, so a Kelvin sign (`U+212A`) is not a `k`, and a full-width letter or colon is not part of a scheme. Anything else before the colon, including `/`, `?`, `#`, `\`, a space inside the scheme, or a null character inside the scheme, means the URL is relative. Characters such as a no-break space, a line separator, and a byte order mark are not stripped by a browser either, so a URL that starts with one has no scheme.

The rest of the URL after the colon is not validated, and `"C:\\file"` has the scheme `c`, as it does for the platform URL parser.

## Edge cases

An empty string, a string of only whitespace or control characters, a string with no colon, and a colon with nothing before it all return `undefined`. A scheme with nothing after the colon, such as `"a:"`, returns the scheme.

Character references are not decoded here. The parser decodes them, so `parseHTMLFragment('<a href="jav&#x09;ascript:x">')` already gives this function a value with a real tab, and the result is `"javascript"`. A literal `"jav&#x09;ascript:"` that reaches this function is not a tab, and the result is `undefined`.

The work stops at the first character that ends the scheme, so the cost depends on the scheme and the leading characters, not on the rest of the URL. There is no pattern to backtrack.

`undefined` means a relative URL, which an allowlist normally accepts. A non-string therefore throws a `TypeError` that names the argument instead of returning `undefined`, so bad input cannot pass as a relative URL.

## Related

- [`parseHTMLFragment`](../parse-html-fragment/parse-html-fragment.md) returns the attribute values this function reads, with character references decoded.
- [`tokenizeHTML`](../tokenize-html/tokenize-html.md) returns the same decoded attribute values as tokens.
- [`isURL`](../is-url/is-url.md) checks that a whole value is a URL. It does not read HTML attribute values the way a browser does.
