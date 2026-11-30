import { typeError } from "../utils/error.util.js";
import { parseFixedOffsetMinutes } from "../utils/time-zone.util.js";

/**
 * Parses a UTC offset into minutes.
 *
 * `Z` is zero. `+05:30`, `+0530`, and `+05` are accepted.
 *
 * @returns Minutes east of UTC, or `undefined` when the text does not match.
 * @throws {@link TypeError} When `value` is not a string.
 * @example
 * parseUTCOffset("+05:30"); // 330
 */
export function parseUTCOffset(value: string): number | undefined {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "parseUTCOffset",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    if (value === "Z" || value === "z") return 0;

    return parseFixedOffsetMinutes(value);
}
