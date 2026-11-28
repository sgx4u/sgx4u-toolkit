import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput } from "../utils/date-input.util.js";

export type IsAfterArgumentsType = {
    date: DateInputType;
    reference: DateInputType;
};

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
    const dateInstant = readDateInput({ value: date });
    const referenceInstant = readDateInput({ value: reference });
    if (dateInstant === undefined || referenceInstant === undefined) {
        return false;
    }

    return dateInstant.getTime() > referenceInstant.getTime();
}
