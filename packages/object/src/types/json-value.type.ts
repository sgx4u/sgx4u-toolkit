/**
 * A JSON object. Keys are strings. Values are JSON values.
 */
export type JSONObjectType = { [key: string]: JSONValueType };

/** A JSON array. */
export type JSONArrayType = JSONValueType[];

/**
 * Data that `JSON.stringify` can represent without loss.
 *
 * `undefined`, functions, symbols, bigints, `NaN`, infinities, and cycles
 * are not JSON values.
 */
export type JSONValueType =
    null | boolean | number | string | JSONArrayType | JSONObjectType;
