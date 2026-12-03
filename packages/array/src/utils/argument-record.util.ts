/**
 * Reads either a bare array or an argument object.
 *
 * A bare array becomes `{ array }`. Any other non-object returns
 * `undefined`.
 */
export function readArrayArguments<
    ArgumentRecord extends { array: readonly unknown[] },
>(input: unknown): ArgumentRecord | undefined {
    if (Array.isArray(input))
        return { array: input } as unknown as ArgumentRecord;

    return readArgumentRecord<ArgumentRecord>(input);
}

/**
 * Reads `array` from the argument object.
 *
 * @returns The same array, or `undefined` when it is not an array.
 */
export function readArray<Item>(array: unknown): readonly Item[] | undefined {
    if (!Array.isArray(array)) return undefined;

    return array as readonly Item[];
}

/**
 * Reads a list of arrays.
 *
 * A non-array list, or any slot that is not an array, returns `undefined`.
 */
export function readArrayList<Item>(
    arrays: unknown,
): readonly (readonly Item[])[] | undefined {
    if (!Array.isArray(arrays)) return undefined;

    for (const array of arrays) {
        if (!Array.isArray(array)) return undefined;
    }

    return arrays as readonly (readonly Item[])[];
}

/**
 * Reads a flat argument object.
 *
 * `null`, `undefined`, arrays, and other non-objects return `undefined` so
 * the caller can treat them as invalid input.
 */
export function readArgumentRecord<ArgumentRecord extends object>(
    input: unknown,
): ArgumentRecord | undefined {
    if (input === null || input === undefined) return undefined;
    if (typeof input !== "object" || Array.isArray(input)) return undefined;

    return input as ArgumentRecord;
}
