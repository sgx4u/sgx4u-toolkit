import { isPlainObjectValue } from "./value-kind.util.js";

/**
 * Whether `value` is the options-object form of a function.
 *
 * The object must be plain, own `requiredKey`, own no symbol keys, and own
 * no string keys outside `allowedKeys`. A data object that merely contains
 * `requiredKey` plus some other field stays data.
 *
 * @param requiredKey - The key that marks the options object, such as `"value"` or `"object"`.
 * @param allowedKeys - Every string key the options object may own, including `requiredKey`.
 * @returns `true` when `value` should be read as parameters.
 */
export function readParameterRecord({
    value,
    requiredKey,
    allowedKeys,
}: {
    value: unknown;
    requiredKey: string;
    allowedKeys: readonly string[];
}): Record<string, unknown> | undefined {
    if (!isPlainObjectValue(value)) return undefined;
    if (!Object.hasOwn(value, requiredKey)) return undefined;
    if (Object.getOwnPropertySymbols(value).length > 0) return undefined;
    if (!Object.keys(value).every((key) => allowedKeys.includes(key))) {
        return undefined;
    }

    return value as Record<string, unknown>;
}
