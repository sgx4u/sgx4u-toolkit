import type { JSONObjectType } from "../types/json-value.type.js";
import { isJSONValue } from "../is-json-value/is-json-value.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

/**
 * Reports whether `value` is a JSON object.
 *
 * Arrays return `false`. The value must otherwise satisfy `isJSONValue`.
 * The function does not throw.
 */
export function isJSONObject(value: unknown): value is JSONObjectType {
    return isPlainObjectValue(value) && isJSONValue(value);
}
