# `createSanitizer`

Returns a sanitizer that holds a validated, frozen policy and a `sanitizeHTML` method that applies it.

## Import

```ts
import { createSanitizer, defaultSanitizerConfig } from "@sgx4u/sanitize";
```

## Signature

```ts
function createSanitizer(config?: SanitizerConfigType): SanitizerType;
```

## Parameters

### `config`

- **Type:** `SanitizerConfigType`
- **Required:** no
- **Default:** `defaultSanitizerConfig`
- **Meaning:** A partial policy. An omitted field keeps the default. An empty array is a narrowing, so `elements: []` allows no elements. Unknown keys throw. Names follow the native Sanitizer API, plus `allowedURLSchemes` and `idPrefix`.

## Examples

```ts
createSanitizer().config.allowedURLSchemes;
// ["http", "https", "mailto"]
```

```ts
createSanitizer({
    ...defaultSanitizerConfig,
    allowedURLSchemes: ["https"],
}).sanitizeHTML('<a href="http://example.com">x</a>');
// "<a>x</a>"
```

```ts
createSanitizer({
    ...defaultSanitizerConfig,
    attributes: [...defaultSanitizerConfig.attributes, "class"],
}).config.needsDomClobberingDenylist;
// false
```

```ts
createSanitizer({ attributes: ["id"] }).config.needsDomClobberingDenylist;
// true
```

## How each field is applied

| Field                         | What `sanitizeHTML` does with it                                                                                                                                                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `elements`                    | Keeps these elements and only the attributes listed for them, plus the global `attributes`. Every other element is dropped with its subtree.                                                                                                                         |
| `removeElements`              | Takes a name out of `elements`, so the element is dropped with its subtree.                                                                                                                                                                                          |
| `replaceWithChildrenElements` | Replaces the element with its children, then sanitizes the output once more so the parser can settle any new nesting. At most two parse-and-write passes run.                                                                                                        |
| `attributes`                  | Allowed on every kept element. An element entry adds its own.                                                                                                                                                                                                        |
| `removeAttributes`            | Takes a name out of every kept element, and an entry's own `removeAttributes` takes it out of that element only.                                                                                                                                                     |
| `allowedURLSchemes`           | Schemes a URL attribute may use, including each `srcset` candidate and each `ping` URL. Relative URLs are always kept. `blob` and `file` are accepted if listed; only `javascript`, `vbscript`, and `data` are refused.                                              |
| `idPrefix`                    | Prefix written on kept `id` and `name` values, and on `#fragment` hrefs, `for`, and ARIA IDREFs that point at them. Default `"user-content-"`. A string must end with `-` or `_` and use only ASCII letters, digits, hyphens, and underscores. `false` turns it off. |
| `comments`                    | Keeps comments that re-parse as one comment. Off by default; see [`sanitizeHTML`](../sanitize-html/sanitize-html.md) for the caveats of embedding kept comments.                                                                                                     |
| `dataAttributes`              | Keeps `data-*` attributes with plain lowercase names.                                                                                                                                                                                                                |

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

The returned object has `config` and `sanitizeHTML`. The method is described in [`sanitizeHTML`](../sanitize-html/sanitize-html.md).

`undefined`, or an omitted argument, uses the default policy. A value that is not a plain object, such as an array, a `Map`, a `Date`, or a class instance, throws `TypeError`. An object with a `null` prototype is accepted. An unknown key, a field with the wrong type, a hole in an array, or an element entry that is not a string or a plain `{ name }` object also throws `TypeError`. Attribute lists on `removeElements` or `replaceWithChildrenElements` throw `TypeError`.

A name that is not a valid HTML element or attribute, or a scheme that is not a valid scheme without a colon, throws `RangeError`. So do elements on the always-removed list (`script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, `html`, `head`, `body`, `fencedframe`, `portal`, the permission elements, and the rest of that list) when they appear in `elements` or `replaceWithChildrenElements`, the attributes `style`, `srcdoc`, and any name that starts with `on` and is longer than two characters, and the schemes `javascript`, `vbscript`, and `data`. Other schemes such as `blob`, `file`, and `jar` are accepted if listed. A `blob:` URL the app creates from user content can host attacker HTML at the app's own origin, and `file:` can point at local files, so only allow those schemes when the app has a reason to. Uppercase names are accepted and lowercased with ASCII only, so a Kelvin sign is not a `k`. The same element cannot be both kept and unwrapped, or both removed and unwrapped, as in the HTML Sanitizer API.

The input object is not changed. The resolved `config` is frozen, and its lists are sorted in code-unit order, so the order does not depend on the default locale. Relative URLs are always allowed and must not be listed in `allowedURLSchemes`. When `id` or `name` ends up allowed on any element, `needsDomClobberingDenylist` is true. `sanitizeHTML` then prefixes those values when `idPrefix` is a string, and drops an `id` or `name` whose final value names a built-in property of `window`, `document`, or a form. `idPrefix` defaults to `"user-content-"`; `false` turns the prefix off. A string must start with a letter, contain only ASCII letters, digits, hyphens, and underscores, end with a hyphen or underscore, and be well-formed with no control characters; anything else throws `RangeError`. A non-string throws `TypeError`. When `target` is kept, `sanitizeHTML` also writes `rel="noopener noreferrer"`. See [`sanitizeHTML`](../sanitize-html/sanitize-html.md).
