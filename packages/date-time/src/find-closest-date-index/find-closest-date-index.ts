import { closestDate } from "../utils/compare.util.js";
import type { FindClosestDateIndexArgumentsType } from "./find-closest-date-index.type.js";

/**
 * Returns the index of the candidate nearest to a target.
 *
 * On a tie the earlier candidate wins. Equal candidates keep the first
 * index. An empty list returns `-1`.
 *
 * @throws {@link TypeError} When `candidates` is not an array.
 * @throws {@link RangeError} When `target` or a candidate is not a real date.
 * @example
 * findClosestDateIndex({
 *   target: "2024-01-01T12:00:00Z",
 *   candidates: ["2024-01-02T00:00:00Z", "2024-01-01T00:00:00Z"],
 * }); // 1
 */
export function findClosestDateIndex({
    target,
    candidates,
}: FindClosestDateIndexArgumentsType): number {
    return (
        closestDate({
            functionName: "findClosestDateIndex",
            target,
            candidates,
        })?.index ?? -1
    );
}
