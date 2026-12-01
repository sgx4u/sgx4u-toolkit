import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";

/**
 * Returns whole seconds since the Unix epoch, rounded toward minus infinity.
 *
 * @returns The second count, or `undefined` when `date` is not a real date. Negative instants round toward more negative values.
 * @example
 * toUnixSeconds("1970-01-01T00:00:01.900Z"); // 1
 */
export function toUnixSeconds(date: DateInputType): number | undefined {
    const resolved = readDateInput({
        functionName: "toUnixSeconds",
        value: date,
    });
    if (resolved === undefined) return undefined;

    return Math.floor(resolved.getTime() / 1000);
}
