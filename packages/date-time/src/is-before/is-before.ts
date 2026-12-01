import { readDateInput } from "../utils/date-input.util.js";
import type { IsBeforeArgumentsType } from "./is-before.type.js";

/**
 * Reports whether `date` is strictly earlier than `reference`.
 *
 * Equal instants return `false`. A value that is not a real date returns
 * `false`.
 *
 * @example
 * isBefore({ date: "2024-01-01T00:00:00Z", reference: "2024-01-02T00:00:00Z" }); // true
 */
export function isBefore({ date, reference }: IsBeforeArgumentsType): boolean {
    const dateInstant = readDateInput({
        functionName: "isBefore",
        value: date,
    });
    const referenceInstant = readDateInput({
        functionName: "isBefore",
        value: reference,
    });
    if (dateInstant === undefined || referenceInstant === undefined) {
        return false;
    }

    return dateInstant.getTime() < referenceInstant.getTime();
}
