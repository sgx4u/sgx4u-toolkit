/**
 * An element in a sanitizer config: a name, or a name with attributes.
 *
 * Attribute lists on the entry add to the global `attributes` list for
 * that element only. `removeAttributes` on the entry subtracts from it.
 */
export type SanitizerElementEntryType =
    | string
    | {
          /** Lowercased on read. Must be a valid HTML element name. */
          name: string;
          /** Extra attributes allowed on this element. */
          attributes?: readonly SanitizerAttributeEntryType[];
          /** Attributes to drop from this element even if they are global. */
          removeAttributes?: readonly SanitizerAttributeEntryType[];
      };

/** An attribute in a sanitizer config: a name, or an object with a name. */
export type SanitizerAttributeEntryType = string | { name: string };

/**
 * Caller-supplied policy for `createSanitizer`.
 *
 * An omitted field keeps the default. An empty array is a narrowing, not
 * a default: `elements: []` allows no elements. Unknown keys throw.
 * Names follow the native Sanitizer API, plus `allowedURLSchemes` and `idPrefix`.
 */
export interface SanitizerConfigType {
    /**
     * Elements to keep, with optional per-element attributes.
     *
     * @defaultValue the package's strict allowlist
     */
    elements?: readonly SanitizerElementEntryType[];

    /**
     * Elements to drop even if they appear in `elements`.
     *
     * @defaultValue []
     */
    removeElements?: readonly SanitizerElementEntryType[];

    /**
     * Elements to unwrap, keeping their children.
     *
     * Names on the always-removed list cannot be unwrapped, and a name
     * cannot also be in `elements` or `removeElements`.
     *
     * @defaultValue []
     */
    replaceWithChildrenElements?: readonly SanitizerElementEntryType[];

    /**
     * Attributes allowed on every kept element.
     *
     * @defaultValue ["title", "lang", "dir"]
     */
    attributes?: readonly SanitizerAttributeEntryType[];

    /**
     * Attributes to drop even if they appear in `attributes` or on an element.
     *
     * @defaultValue []
     */
    removeAttributes?: readonly SanitizerAttributeEntryType[];

    /**
     * Whether comments are kept. The default drops them.
     *
     * @defaultValue false
     */
    comments?: boolean;

    /**
     * Whether every `data-*` attribute is kept.
     *
     * An explicit name in `attributes` can still allow one `data-*`
     * attribute when this is false.
     *
     * @defaultValue false
     */
    dataAttributes?: boolean;

    /**
     * Schemes kept on URL-bearing attributes, without a trailing colon.
     *
     * Relative URLs are always allowed and must not be listed. `javascript`,
     * `vbscript`, and `data` are always rejected.
     *
     * @defaultValue ["http", "https", "mailto"]
     */
    allowedURLSchemes?: readonly string[];

    /**
     * Prefix written in front of kept `id` and `name` values, and in
     * front of same-document `#fragment` hrefs, `usemap` hashes, `for`,
     * `headers`, and ARIA IDREF attributes that point at them.
     *
     * The default, `"user-content-"`, is what GitHub writes on heading
     * ids. A string must start with a letter, contain only ASCII letters,
     * digits, hyphens, and underscores, end with a hyphen or underscore,
     * and be well-formed with no control characters. Ending with a hyphen
     * or underscore stops a short prefix such as `"co"` from leaving
     * `id="config"` unprefixed. A value that already starts with the
     * prefix is left unchanged, so a second sanitize pass does not double
     * it. `false` turns the prefix off; the clobbering denylist still
     * applies. An empty or invalid string throws `RangeError`; a
     * non-string throws `TypeError`.
     *
     * @defaultValue "user-content-"
     */
    idPrefix?: string | false;
}

/** The default config after every field has been filled in. */
export type CompleteSanitizerConfigType = {
    readonly elements: readonly SanitizerElementEntryType[];
    readonly removeElements: readonly SanitizerElementEntryType[];
    readonly replaceWithChildrenElements: readonly SanitizerElementEntryType[];
    readonly attributes: readonly SanitizerAttributeEntryType[];
    readonly removeAttributes: readonly SanitizerAttributeEntryType[];
    readonly comments: boolean;
    readonly dataAttributes: boolean;
    readonly allowedURLSchemes: readonly string[];
    readonly idPrefix: string | false;
};

/** One kept element and the attributes allowed on it. */
export interface ResolvedElementPolicyType {
    /** Lowercase element name. */
    readonly name: string;
    /** Lowercase attribute names, sorted, already merged with globals. */
    readonly attributes: readonly string[];
}

/**
 * The policy `createSanitizer` has accepted.
 *
 * Arrays are frozen. A later PR will walk HTML with this policy; this
 * object is the only public surface of the returned sanitizer until then.
 */
export interface ResolvedSanitizerConfigType {
    /** Kept elements, sorted by name in code-unit order. */
    readonly elements: readonly ResolvedElementPolicyType[];
    /** Elements to unwrap, sorted. Empty by default. */
    readonly replaceWithChildrenElements: readonly string[];
    /** Whether comments are kept. */
    readonly comments: boolean;
    /** Whether every `data-*` attribute is kept. */
    readonly dataAttributes: boolean;
    /** Allowed schemes, lowercase, sorted, without a colon. */
    readonly allowedURLSchemes: readonly string[];
    /**
     * Attributes whose values are URLs, including `srcset`, `ping`, and
     * the rest of the fixed list.
     *
     * The list is the only source of truth and is not configurable. A
     * rejected URL, or one rejected piece of a list, drops the attribute.
     */
    readonly urlAttributes: readonly string[];
    /**
     * Prefix applied to kept `id` and `name` values, or `false` when
     * the prefix is off. See {@link SanitizerConfigType.idPrefix}.
     */
    readonly idPrefix: string | false;
    /**
     * True when `id` or `name` is allowed on any element. `sanitizeHTML`
     * then applies {@link idPrefix} when it is a string, and drops an
     * `id` or `name` whose final value names a built-in property of
     * `window`, `document`, or a form, such as `cookie` or `location`.
     */
    readonly needsDomClobberingDenylist: boolean;
}

/** A validated sanitizer policy and the function that applies it. */
export interface SanitizerType {
    /** The frozen policy this instance uses. */
    readonly config: ResolvedSanitizerConfigType;
    /**
     * Returns `html` with everything outside `config` removed.
     *
     * @throws {@link TypeError} When `html` is not a string.
     */
    sanitizeHTML(html: string): string;
}
