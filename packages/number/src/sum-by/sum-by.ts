import type { SumByArgumentsType } from "./sum-by.type.js";
import { sum } from "../sum/sum.js";

/** Sums the finite numbers returned by `iteratee`. */
export function sumBy<Item>(
    sumByArguments: SumByArgumentsType<Item>,
): number | undefined {
    return sum(
        sumByArguments.values.map((item, index) =>
            sumByArguments.iteratee(item, index),
        ),
    );
}
