import { mean } from "../mean/mean.js";

export function meanBy<Item>(parameters: {
    values: readonly Item[];
    iteratee: (item: Item, index: number) => number;
}): number | undefined {
    return mean(
        parameters.values.map((item, index) =>
            parameters.iteratee(item, index),
        ),
    );
}
