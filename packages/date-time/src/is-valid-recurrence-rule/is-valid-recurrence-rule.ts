import { typeError } from "../utils/error.util.js";
import { parseRecurrenceText } from "../utils/recurrence.util.js";

/**
 * Reports whether text is a supported recurrence rule.
 *
 * @throws {@link TypeError} When `value` is not a string.
 * @example
 * isValidRecurrenceRule("DTSTART:20261126T090000Z\nRRULE:FREQ=DAILY"); // true
 */
export function isValidRecurrenceRule(value: string): boolean {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "isValidRecurrenceRule",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    return (
        parseRecurrenceText({
            value,
            functionName: "isValidRecurrenceRule",
        }) !== undefined
    );
}
