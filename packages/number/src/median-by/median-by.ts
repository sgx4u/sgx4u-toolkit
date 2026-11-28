import { median } from "../median/median.js";

export function medianBy<Item>(parameters: {
    values: readonly Item[];
    iteratee: (item: Item, index: number) => number;
}): number | undefined {
    return median(
        parameters.values.map((item, index) =>
            parameters.iteratee(item, index),
        ),
    );
}
