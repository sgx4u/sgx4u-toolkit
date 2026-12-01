import { extremeDate } from "../utils/compare.util.js";
import type { GetEarliestDateArgumentsType } from "./get-earliest-date.type.js";

/**
 * Returns the earliest date in a list.
 *
 * The input array is not reordered. An empty list returns `undefined`.
 *
 * @throws {@link TypeError} When `dates` is not an array, or an entry has the wrong type.
 * @throws {@link RangeError} When an entry is not a real date.
 * @example
 * getEarliestDate({ dates: ["2024-01-02T00:00:00Z", "2024-01-01T00:00:00Z"] })?.toISOString(); // "2024-01-01T00:00:00.000Z"
 */
export function getEarliestDate({
    dates,
}: GetEarliestDateArgumentsType): Date | undefined {
    return extremeDate({
        functionName: "getEarliestDate",
        dates,
        direction: "earliest",
    });
}
