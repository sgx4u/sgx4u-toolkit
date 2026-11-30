import type { MeanByArgumentsType } from "./mean-by.type.js";
import { mean } from "../mean/mean.js";

/** Returns the mean of the numbers returned by `iteratee`. */
export function meanBy<Item>(
    meanByArguments: MeanByArgumentsType<Item>,
): number | undefined {
    return mean(
        meanByArguments.values.map((item, index) =>
            meanByArguments.iteratee(item, index),
        ),
    );
}
