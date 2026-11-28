import { readItem } from "../utils/array.util.js";

/**
 * Flattens nested arrays until none remain.
 *
 * Only arrays are opened. A `Set`, a string, a typed array, or another
 * iterable stays as one item. The input is not mutated. A non-array
 * returns `undefined`.
 *
 * @param array - The source array. Pass the array itself, not an arguments object.
 */
export function flattenDeep(array: readonly unknown[]): unknown[];
export function flattenDeep(
    array:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function flattenDeep(array: unknown): unknown[] | undefined {
    if (!Array.isArray(array)) return undefined;

    return flattenUntilDone(array);
}

/**
 * Opens every nested array, using an explicit stack.
 *
 * @returns A new dense array with no nested arrays.
 */
function flattenUntilDone(array: readonly unknown[]): unknown[] {
    const result: unknown[] = [];
    const stack: Array<{ source: readonly unknown[]; index: number }> = [
        { source: array, index: 0 },
    ];
    while (stack.length > 0) {
        const current = stack[stack.length - 1];
        if (current === undefined || current.index >= current.source.length) {
            stack.pop();
            continue;
        }

        const item = readItem({ array: current.source, index: current.index });
        current.index += 1;
        if (Array.isArray(item)) {
            stack.push({ source: item, index: 0 });
            continue;
        }

        result.push(item);
    }

    return result;
}
