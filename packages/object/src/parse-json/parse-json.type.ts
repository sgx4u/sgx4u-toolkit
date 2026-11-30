/**
 * A `JSON.parse` reviver.
 *
 * `this` is the object that holds the key. Returning `undefined` deletes an
 * object key, matching `JSON.parse`.
 */
export type JSONReviverType = (
    this: unknown,
    key: string,
    value: unknown,
) => unknown;

/** Arguments for the options form of `parseJSON`. */
export type ParseJSONArgumentsType = {
    /** JSON text. A non-string returns `undefined`. */
    text: string;
    /**
     * Called for every value, from the inside out.
     *
     * A dangerous key is still dropped when this returns a value for it.
     *
     * @defaultValue omitted. No reviver runs.
     * @throws {@link TypeError} When the property is present and is not a function.
     */
    reviver?: JSONReviverType;
};
