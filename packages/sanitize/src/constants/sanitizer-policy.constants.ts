/**
 * Element names that cannot be allowed or unwrapped in v0.
 *
 * They either execute script, load a nested browsing context, carry a
 * form that can exfiltrate, switch the parser into raw text, open a
 * foreign content namespace, merge attributes onto the document
 * element, or expose a page capability such as a permission prompt.
 * `createSanitizer` throws `RangeError` if a config names one of them
 * in `elements` or `replaceWithChildrenElements`. SVG and MathML stay
 * on this list even when a caller tries to opt in. The names are
 * lowercase ASCII.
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
    "html",
    "head",
    "body",
    "fencedframe",
    "portal",
    "geolocation",
    "usermedia",
    "permission",
    "selectedcontent",
    "image",
    "isindex",
    "keygen",
]);

/** Schemes that must never appear in `allowedURLSchemes`. */
export const alwaysRejectedSchemes: readonly string[] = Object.freeze([
    "javascript",
    "vbscript",
    "data",
]);

/**
 * Attributes whose values are URLs.
 *
 * This is the only list the sanitizer consults, and callers cannot
 * replace it. Every name here is scheme-checked when a config allows
 * the attribute; a name not on this list is not treated as a URL.
 * `ping`, `archive`, and `itemtype` are space-separated URL lists.
 * `srcset` and `imagesrcset` are split on ASCII whitespace and commas.
 * A rejected URL, or one rejected piece of a list, drops the attribute,
 * not the element.
 */
export const urlAttributes: readonly string[] = Object.freeze([
    "action",
    "archive",
    "background",
    "cite",
    "codebase",
    "data",
    "dynsrc",
    "formaction",
    "href",
    "icon",
    "imagesrcset",
    "itemid",
    "itemtype",
    "longdesc",
    "lowsrc",
    "manifest",
    "ping",
    "poster",
    "src",
    "srcset",
    "usemap",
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
