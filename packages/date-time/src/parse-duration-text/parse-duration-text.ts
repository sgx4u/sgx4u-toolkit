import type { DurationType } from "../types/duration.type.js";
import { typeError } from "../utils/error.util.js";
import { isDurationValue } from "../utils/duration.util.js";
import { parseDurationWords } from "../utils/duration-text.util.js";

/**
 * Parses English duration text.
 *
 * Units may repeat and may appear in any order. A leading `-` negates
 * every field. `1:30:00` is also accepted. Anything else returns `undefined`.
 *
 * @returns The duration, or `undefined` when the text does not match.
 * @throws {@link TypeError} When `value` is not a string.
 * @example
 * parseDurationText("1h 30m"); // { hours: 1, minutes: 30 }
 */
export function parseDurationText(value: string): DurationType | undefined {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "parseDurationText",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    const duration = parseDurationWords(value);
    if (duration === undefined || !isDurationValue(duration)) return undefined;

    return duration;
}
