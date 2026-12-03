import type { ArrayPatchType } from "../types/patch.type.js";
import type { EqualsType } from "../types/equals.type.js";

/**
 * LCS lengths of every remaining suffix pair from `start` onward.
 *
 * `table[row][column]` is the length of an LCS of `first` from `row` onward
 * and `second` from `column` onward. The extra last row and column are zero.
 * Rows and columns before `start` are never read, so they stay empty.
 */
function suffixLengths<Item>({
    first,
    second,
    equals,
    start,
}: {
    first: readonly Item[];
    second: readonly Item[];
    equals: EqualsType<Item>;
    start: number;
}): number[][] {
    const rowCount = first.length + 1;
    const columnCount = second.length + 1;
    const table: number[][] = [];
    for (let row = 0; row < rowCount; row += 1) {
        table.push(row < start ? [] : new Array<number>(columnCount).fill(0));
    }

    for (let row = first.length - 1; row >= start; row -= 1) {
        for (let column = second.length - 1; column >= start; column -= 1) {
            const currentRow = table[row] as number[];
            if (
                equals({
                    left: first[row] as Item,
                    right: second[column] as Item,
                })
            ) {
                const diagonal = (table[row + 1] as number[])[
                    column + 1
                ] as number;
                currentRow[column] = diagonal + 1;
            } else {
                const skipFirst = (table[row + 1] as number[])[
                    column
                ] as number;
                const skipSecond = currentRow[column + 1] as number;
                currentRow[column] =
                    skipFirst > skipSecond ? skipFirst : skipSecond;
            }
        }
    }

    return table;
}

/**
 * One LCS, preferring earlier items of `first` when several exist.
 *
 * The walk takes a match when the items are equal. When they differ and
 * both skips preserve the same length, it skips `second`, which leaves the
 * earlier item of `first` available for a later match. The walk would take
 * a shared prefix item by item anyway, so the table starts after it.
 *
 * @param first - The previous sequence. Result items come from here.
 */
export function longestCommonSubsequence<Item>({
    first,
    second,
    equals,
}: {
    first: readonly Item[];
    second: readonly Item[];
    equals: EqualsType<Item>;
}): Item[] {
    const result = commonPrefix({ first, second, equals });
    const table = suffixLengths({
        first,
        second,
        equals,
        start: result.length,
    });
    let row = result.length;
    let column = result.length;
    while (row < first.length && column < second.length) {
        if (
            equals({ left: first[row] as Item, right: second[column] as Item })
        ) {
            result.push(first[row] as Item);
            row += 1;
            column += 1;
            continue;
        }

        const skipSecond = (table[row] as number[])[column + 1] as number;
        const skipFirst = (table[row + 1] as number[])[column] as number;
        if (skipSecond >= skipFirst) {
            column += 1;
        } else {
            row += 1;
        }
    }

    return result;
}

/**
 * A sequence diff as keep, insert, and remove runs.
 *
 * The runs turn `first` into `second`. Adjacent operations of the same kind
 * are one run. Items in a keep run come from `second`. A shared prefix is
 * kept without building table rows for it.
 */
export function sequencePatch<Item>({
    first,
    second,
    equals,
}: {
    first: readonly Item[];
    second: readonly Item[];
    equals: EqualsType<Item>;
}): ArrayPatchType<Item>[] {
    const prefixLength = commonPrefix({ first, second, equals }).length;
    const table = suffixLengths({
        first,
        second,
        equals,
        start: prefixLength,
    });
    const operations: Array<{
        type: ArrayPatchType<Item>["type"];
        item: Item;
    }> = second.slice(0, prefixLength).map((item) => ({ type: "keep", item }));
    let row = prefixLength;
    let column = prefixLength;
    while (row < first.length && column < second.length) {
        if (
            equals({ left: first[row] as Item, right: second[column] as Item })
        ) {
            operations.push({ type: "keep", item: second[column] as Item });
            row += 1;
            column += 1;
            continue;
        }

        const skipSecond = (table[row] as number[])[column + 1] as number;
        const skipFirst = (table[row + 1] as number[])[column] as number;
        if (skipSecond >= skipFirst) {
            operations.push({ type: "insert", item: second[column] as Item });
            column += 1;
        } else {
            operations.push({ type: "remove", item: first[row] as Item });
            row += 1;
        }
    }

    while (row < first.length) {
        operations.push({ type: "remove", item: first[row] as Item });
        row += 1;
    }

    while (column < second.length) {
        operations.push({ type: "insert", item: second[column] as Item });
        column += 1;
    }

    return coalesceOperations(operations);
}

/** Groups a flat list of operations into runs. */
function coalesceOperations<Item>(
    operations: readonly { type: ArrayPatchType<Item>["type"]; item: Item }[],
): ArrayPatchType<Item>[] {
    const runs: ArrayPatchType<Item>[] = [];
    for (const operation of operations) {
        const previous = runs[runs.length - 1];
        if (previous !== undefined && previous.type === operation.type) {
            previous.items.push(operation.item);
            continue;
        }

        if (operation.type === "keep") {
            runs.push({ type: "keep", items: [operation.item] });
        } else if (operation.type === "insert") {
            runs.push({ type: "insert", items: [operation.item] });
        } else {
            runs.push({ type: "remove", items: [operation.item] });
        }
    }

    return runs;
}

/** Shared leading items. */
export function commonPrefix<Item>({
    first,
    second,
    equals,
}: {
    first: readonly Item[];
    second: readonly Item[];
    equals: EqualsType<Item>;
}): Item[] {
    const result: Item[] = [];
    const limit = first.length < second.length ? first.length : second.length;
    for (let index = 0; index < limit; index += 1) {
        const left = first[index] as Item;
        if (!equals({ left, right: second[index] as Item })) {
            break;
        }

        result.push(left);
    }

    return result;
}

/** Shared trailing items, in forward order. */
export function commonSuffix<Item>({
    first,
    second,
    equals,
}: {
    first: readonly Item[];
    second: readonly Item[];
    equals: EqualsType<Item>;
}): Item[] {
    const reversed: Item[] = [];
    let firstIndex = first.length - 1;
    let secondIndex = second.length - 1;
    while (firstIndex >= 0 && secondIndex >= 0) {
        const left = first[firstIndex] as Item;
        if (!equals({ left, right: second[secondIndex] as Item })) {
            break;
        }

        reversed.push(left);
        firstIndex -= 1;
        secondIndex -= 1;
    }

    reversed.reverse();
    return reversed;
}
