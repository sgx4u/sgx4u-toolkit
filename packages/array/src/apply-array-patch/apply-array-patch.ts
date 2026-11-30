import type { ApplyArrayPatchArgumentsType } from "./apply-array-patch.type.js";
import { typeError } from "../utils/errors.util.js";
import { sameValueZero } from "../utils/equality.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Applies a sequence patch and returns the next array.
 *
 * `insert` appends the run's items and consumes nothing. `keep` requires
 * the next source items to match the run under SameValueZero and copies
 * those source items. `remove` requires the same match and skips the
 * source items. A keep or remove that does not match returns `undefined`.
 * Source items left over after the patch also return `undefined`.
 *
 * The patch must be an array of runs whose `type` is `"keep"`, `"insert"`,
 * or `"remove"` and whose `items` is an array. A value that is not an arguments
 * object, or whose `array` is not an array, returns `undefined`. Neither
 * input is mutated. Success returns a new array.
 *
 * @throws {@link TypeError} When `patch` is not an array, a run's `type` is not `"keep"`, `"insert"`, or `"remove"`, or a run's `items` is not an array.
 */
export function applyArrayPatch<Item>(
    applyArrayPatchArguments: ApplyArrayPatchArgumentsType<Item>,
): Item[] | undefined;
export function applyArrayPatch(input: unknown): unknown[] | undefined;
export function applyArrayPatch(input: unknown): unknown[] | undefined {
    const applyArrayPatchArguments =
        readArgumentRecord<ApplyArrayPatchArgumentsType<unknown>>(input);
    if (applyArrayPatchArguments === undefined) return undefined;

    const array = readArray(applyArrayPatchArguments.array);
    if (array === undefined) return undefined;

    const runs = readPatch(applyArrayPatchArguments.patch);
    return applyRuns({ array, runs });
}

type PatchRunType = {
    type: "keep" | "insert" | "remove";
    items: readonly unknown[];
};

/**
 * @throws {@link TypeError} When the patch or a run is malformed.
 */
function readPatch(patch: unknown): PatchRunType[] {
    if (!Array.isArray(patch)) {
        throw typeError({
            functionName: "applyArrayPatch",
            name: "patch",
            requirement: "an array",
            received: patch,
        });
    }

    const runs: PatchRunType[] = [];
    for (let index = 0; index < patch.length; index += 1) {
        const run = patch[index];
        if (run === null || typeof run !== "object") {
            throw typeError({
                functionName: "applyArrayPatch",
                name: "patch",
                requirement:
                    'an array of runs whose type is "keep", "insert", or "remove"',
                received: run,
            });
        }

        const type = (run as { type?: unknown }).type;
        const items = (run as { items?: unknown }).items;
        if (type !== "keep" && type !== "insert" && type !== "remove") {
            throw typeError({
                functionName: "applyArrayPatch",
                name: "patch",
                requirement:
                    'a run whose type is "keep", "insert", or "remove"',
                received: type,
            });
        }

        if (!Array.isArray(items)) {
            throw typeError({
                functionName: "applyArrayPatch",
                name: "patch",
                requirement: "a run whose items are an array",
                received: items,
            });
        }

        runs.push({ type, items });
    }

    return runs;
}

/**
 * @param runs - Validated patch runs.
 * @returns The next array, or `undefined` when a run does not match.
 */
function applyRuns({
    array,
    runs,
}: {
    array: readonly unknown[];
    runs: readonly PatchRunType[];
}): unknown[] | undefined {
    const result: unknown[] = [];
    let cursor = 0;
    for (const run of runs) {
        if (run.type === "insert") {
            for (let index = 0; index < run.items.length; index += 1) {
                result.push(run.items[index] as unknown);
            }
            continue;
        }

        for (let index = 0; index < run.items.length; index += 1) {
            if (cursor >= array.length) return undefined;

            const sourceItem = array[cursor] as unknown;
            if (!sameValueZero({ left: sourceItem, right: run.items[index] })) {
                return undefined;
            }

            if (run.type === "keep") {
                result.push(sourceItem);
            }
            cursor += 1;
        }
    }

    if (cursor !== array.length) return undefined;

    return result;
}
