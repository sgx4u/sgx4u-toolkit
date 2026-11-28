import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";

export type IsSameInstantArgumentsType = {
    first: DateInputType;
    second: DateInputType;
};

/**
 * Reports whether two values are the same millisecond.
 *
 * @returns `true` when both instants match, or either value is not a real date.
 * @example
 * isSameInstant({ first: "2024-01-01T00:00:00Z", second: 0 }); // false
 */
export function isSameInstant({
    first,
    second,
}: IsSameInstantArgumentsType): boolean {
    const firstInstant = readDateInput({ value: first });
    const secondInstant = readDateInput({ value: second });
    if (firstInstant === undefined || secondInstant === undefined) return false;

    return firstInstant.getTime() === secondInstant.getTime();
}
