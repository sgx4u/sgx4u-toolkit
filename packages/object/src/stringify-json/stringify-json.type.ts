/**
 * What `stringifyJSON` does when a value points at an ancestor.
 *
 * `"throw"` raises `RangeError`. `"skip"` omits the object key and writes
 * `null` for an array element. `"replace"` writes the string `"[Circular]"`.
 */
export type StringifyCircularType = "throw" | "skip" | "replace";

/** Arguments for the options form of `stringifyJSON`. */
export type StringifyJSONArgumentsType = {
    /** The value to stringify. A non-JSON value follows `JSON.stringify`. */
    value: unknown;
    /**
     * Indent, using the same rules as `JSON.stringify`.
     *
     * A number becomes that many spaces, capped at 10. A string is used as
     * the indent, capped at 10 characters.
     *
     * @defaultValue omitted. No extra indent is written.
     */
    space?: string | number;
    /**
     * Sort object keys by UTF-16 code unit order.
     *
     * Array order is unchanged. The sort is `Array.prototype.sort` on the
     * keys, not `localeCompare`.
     *
     * @defaultValue `false`
     */
    stable?: boolean;
    /**
     * What to do when a value points at an ancestor.
     *
     * @defaultValue `"throw"`
     */
    circular?: StringifyCircularType;
};
