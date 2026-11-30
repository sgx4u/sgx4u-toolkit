import type { EqualsType } from "../types/equals.type.js";
import type {
    ToggleItemArgumentsType,
    TogglePlacementType,
} from "./toggle-item.type.js";
import { copyArray } from "../utils/array.util.js";
import { assertChoice } from "../utils/errors.util.js";
import { resolveEquals } from "../utils/equality.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

const placements = ["start", "end"] as const;

/**
 * Removes every equal item, or inserts the item when none exist.
 *
 * A match removes all equal items. No match inserts `item` at the end, or
 * at the start when `placement` is `"start"`. An unknown placement throws
 * before the source array is read. The input is not mutated.
 *
 * @returns The new array, or `undefined` when `array` is not an array.
 * @throws {@link RangeError} When `placement` is present and is not `"start"` or `"end"`.
 * @throws {@link TypeError} When `equals` is present and is not a function.
 */
export function toggleItem<Item>(
    toggleItemArguments: ToggleItemArgumentsType<Item>,
): Item[] | undefined {
    const resolved =
        readArgumentRecord<ToggleItemArgumentsType<Item>>(toggleItemArguments);
    if (resolved === undefined) return undefined;

    assertChoice({
        functionName: "toggleItem",
        name: "placement",
        value: resolved.placement,
        choices: placements,
    });
    if (resolved.equals !== undefined) {
        resolveEquals(resolved.equals, "toggleItem");
    }

    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    const placement: TogglePlacementType =
        resolved.placement === "start" ? "start" : "end";
    return toggle({
        array,
        item: resolved.item,
        equals: resolveEquals(resolved.equals, "toggleItem"),
        placement,
    });
}

/**
 * Removes every equal item, or inserts `item` at `placement`.
 *
 * @returns The new array.
 */
function toggle<Item>({
    array,
    item,
    equals,
    placement,
}: {
    array: readonly Item[];
    item: Item;
    equals: EqualsType<Item>;
    placement: TogglePlacementType;
}): Item[] {
    const copy = copyArray(array);
    let found = false;
    for (let index = 0; index < copy.length; index += 1) {
        if (equals({ left: copy[index] as Item, right: item })) {
            found = true;
            break;
        }
    }

    if (found) {
        return copy.filter(
            (candidate) => !equals({ left: candidate, right: item }),
        );
    }

    if (placement === "start") return [item, ...copy];

    return [...copy, item];
}
