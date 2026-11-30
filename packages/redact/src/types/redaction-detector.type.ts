/** One match a detector found, as UTF-16 offsets into the scanned text. */
export interface RedactionMatchType {
    /** Offset of the first character of the match. */
    start: number;
    /** Offset just past the last character of the match. */
    end: number;
}

/**
 * Finds one kind of value in text.
 *
 * Built-in detectors are exported as constants. A custom detector, for
 * example one backed by a model or a domain list, plugs in with the same
 * shape.
 */
export interface RedactionDetectorType {
    /** Entity type used in placeholders and findings, such as `EMAIL_ADDRESS`. */
    entityType: string;
    /**
     * Returns every match in `text`. Matches may overlap; the longest one
     * wins and a tie goes to the detector listed first.
     */
    find: (text: string) => Iterable<RedactionMatchType>;
    /**
     * Returns the short hint used by `style: "mask"`.
     *
     * @defaultValue The value with every character masked except the last four, or all of them when it is shorter than 12 characters.
     */
    mask?: (value: string) => string;
    /**
     * Longest match `find` can return. `createRedactionStream` holds back
     * at least this many characters so a value split across chunks is still
     * found.
     *
     * @defaultValue 256
     */
    maximumLength?: number;
}

/**
 * Name of a built-in detector group. `"phone"` is every phone region and
 * `"secrets"` is every secret rule.
 */
export type RedactionDetectorNameType =
    | "secrets"
    | "email"
    | "creditCard"
    | "aadhaar"
    | "PAN"
    | "UPIID"
    | "phone"
    | "ipAddress";
