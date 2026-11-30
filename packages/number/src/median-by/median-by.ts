import type { MedianByArgumentsType } from "./median-by.type.js";
import { median } from "../median/median.js";

/** Returns the median of the numbers returned by `iteratee`. */
export function medianBy<Item>(
    medianByArguments: MedianByArgumentsType<Item>,
): number | undefined {
    return median(
        medianByArguments.values.map((item, index) =>
            medianByArguments.iteratee(item, index),
        ),
    );
}
