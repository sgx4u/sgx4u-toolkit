import type { JSONArrayType } from "../types/json-value.type.js";
import { isJSONValue } from "../is-json-value/is-json-value.js";

/**
 * Reports whether `value` is a JSON array.
 *
 * Holes, `undefined` elements, and cycles return `false`. The function does
 * not throw.
 */
export function isJSONArray(value: unknown): value is JSONArrayType {
    return Array.isArray(value) && isJSONValue(value);
}
