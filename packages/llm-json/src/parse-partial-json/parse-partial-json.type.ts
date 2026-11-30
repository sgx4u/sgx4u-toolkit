/** What to do with a number that is cut off at the end of `text`. */
export type TruncatedNumberMode = "drop" | "keep";

/**
 * Options for `parsePartialJSON`.
 */
export interface ParsePartialJSONOptions {
    /**
     * Deepest container nesting that is still parsed.
     *
     * The root container counts as 1. A deeper value makes the parse return
     * `undefined`.
     *
     * @defaultValue 512
     */
    maximumDepth?: number;

    /**
     * A lexically complete number that touches the end of `text`.
     *
     * `"drop"` leaves its key or element out, because `12` may still become
     * `123`. `"keep"` includes it. `-`, `1.`, and `1e` are never completed.
     *
     * @defaultValue "drop"
     */
    truncatedNumber?: TruncatedNumberMode;
}

/**
 * A JSON value that may still be incomplete.
 */
export interface ParsePartialJSONResult {
    /** The value read so far. Missing closers are filled in. */
    value: unknown;

    /** True only when `text` was one whole JSON value. */
    complete: boolean;

    /**
     * JSON Pointer of the place where `text` ended.
     *
     * Present only when `complete` is false. `""` is the root.
     */
    truncatedAt?: string;
}
