/**
 * Element names that cannot be allowed or unwrapped in v0.
 *
 * They either execute script, load a nested browsing context, carry a
 * form that can exfiltrate, switch the parser into raw text, or open a
 * foreign content namespace. SVG and MathML stay on this list even when
 * a caller tries to opt in. The names are lowercase ASCII.
 */
export const alwaysRemovedElements: readonly string[] = Object.freeze([
    "script",
    "style",
    "iframe",
    "frame",
    "frameset",
    "object",
    "embed",
    "applet",
    "noscript",
    "noembed",
    "noframes",
    "template",
    "svg",
    "math",
    "link",
    "meta",
    "base",
    "form",
    "input",
    "button",
    "select",
    "textarea",
    "option",
    "title",
    "xmp",
    "plaintext",
    "listing",
]);

/** Schemes that must never appear in `allowedURLSchemes`. */
export const alwaysRejectedSchemes: readonly string[] = Object.freeze([
    "javascript",
    "vbscript",
    "data",
]);

/**
 * Attributes whose values are URLs, including each `srcset` candidate.
 *
 * `sanitizeHTML` applies the scheme allowlist to these names
 * when they are present on a kept element. A rejected URL drops the
 * attribute, not the element.
 */
export const urlAttributes: readonly string[] = Object.freeze([
    "href",
    "src",
    "cite",
    "action",
    "formaction",
    "poster",
    "srcset",
    "xlink:href",
]);

/**
 * Default element names that only receive the global attributes.
 *
 * `a`, `img`, `th`, `td`, `time`, `blockquote`, and `q` are listed
 * separately because they have their own attributes.
 */
export const defaultPlainElements: readonly string[] = Object.freeze([
    "p",
    "br",
    "hr",
    "b",
    "strong",
    "i",
    "em",
    "u",
    "s",
    "del",
    "ins",
    "sub",
    "sup",
    "small",
    "mark",
    "code",
    "pre",
    "kbd",
    "samp",
    "cite",
    "abbr",
    "dfn",
    "ul",
    "ol",
    "li",
    "dl",
    "dt",
    "dd",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "table",
    "thead",
    "tbody",
    "tfoot",
    "tr",
    "caption",
    "span",
    "div",
    "figure",
    "figcaption",
]);

/** Global attributes on every allowed element. No class, id, or style. */
export const defaultGlobalAttributes: readonly string[] = Object.freeze([
    "title",
    "lang",
    "dir",
]);

/** Default schemes. Relative URLs are always allowed and are not listed. */
export const defaultAllowedURLSchemes: readonly string[] = Object.freeze([
    "http",
    "https",
    "mailto",
]);

export const alwaysRemovedElementSet: ReadonlySet<string> = new Set(
    alwaysRemovedElements,
);

export const alwaysRejectedSchemeSet: ReadonlySet<string> = new Set(
    alwaysRejectedSchemes,
);

export const urlAttributeSet: ReadonlySet<string> = new Set(urlAttributes);

/**
 * Void elements, which the serializer writes without an end tag.
 *
 * The list matches the one in `parseHTMLFragment`, so a kept void
 * element re-parses with no children.
 */
export const voidElementSet: ReadonlySet<string> = new Set([
    "area",
    "base",
    "basefont",
    "bgsound",
    "br",
    "col",
    "embed",
    "frame",
    "hr",
    "img",
    "input",
    "keygen",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
]);
