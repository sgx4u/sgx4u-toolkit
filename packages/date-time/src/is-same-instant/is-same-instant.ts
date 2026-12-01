import { readDateInput } from "../utils/date-input.util.js";
import type { IsSameInstantArgumentsType } from "./is-same-instant.type.js";

/**
 * Reports whether two values are the same millisecond.
 *
 * @returns `true` when both values are real dates at the same millisecond.
 *   Either value not being a real date returns `false`.
 * @example
 * isSameInstant({ first: "2024-01-01T00:00:00Z", second: 0 }); // false
 */
export function isSameInstant({
    first,
    second,
}: IsSameInstantArgumentsType): boolean {
    const firstInstant = readDateInput({
        functionName: "isSameInstant",
        value: first,
    });
    const secondInstant = readDateInput({
        functionName: "isSameInstant",
        value: second,
    });
    if (firstInstant === undefined || secondInstant === undefined) return false;

    return firstInstant.getTime() === secondInstant.getTime();
}
