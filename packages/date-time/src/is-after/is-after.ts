import { readDateInput } from "../utils/date-input.util.js";
import type { IsAfterArgumentsType } from "./is-after.type.js";

/**
 * Reports whether `date` is strictly later than `reference`.
 *
 * Equal instants return `false`. A value that is not a real date returns
 * `false`.
 *
 * @example
 * isAfter({ date: "2024-01-02T00:00:00Z", reference: "2024-01-01T00:00:00Z" }); // true
 */
export function isAfter({ date, reference }: IsAfterArgumentsType): boolean {
    const dateInstant = readDateInput({ functionName: "isAfter", value: date });
    const referenceInstant = readDateInput({
        functionName: "isAfter",
        value: reference,
    });
    if (dateInstant === undefined || referenceInstant === undefined) {
        return false;
    }

    return dateInstant.getTime() > referenceInstant.getTime();
}
