import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { readPathSegments } from "../utils/path-edit.util.js";
import {
    arrayIndexFromSegment,
    resolvePathSegments,
} from "../utils/path-text.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { PathSegmentType } from "../types/path.type.js";
import type { PickPathsArgumentsType } from "./pick-paths.type.js";

/**
 * Rebuilds an object that contains only the given paths.
 *
 * Each path is read with `readPathSegments` and copied into the result, from
 * left to right. A missing path, an illegal path, and an empty path are left
 * out. A later path overwrites an earlier one when they select the same
 * location. Leaf values keep their references. The input is not mutated.
 *
 * Every container on the way is created to match the container it came from:
 * an array stays an array, and an object stays an object even when its key
 * looks like an index. The result is a new plain object, or a new array when
 * `object` is an array. Dangerous keys are skipped, so a path such as `__proto__.polluted`
 * is not copied and does not change `Object.prototype`. `null`, primitives,
 * and functions return `undefined`.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The projection, or `undefined` when `object` is not object-like or `paths` is not an array.
 * @throws {@link RangeError} When `pathStyle` is unknown or `pathDelimiter` is empty.
 */
export function pickPaths(pickPathsArguments: PickPathsArgumentsType): unknown {
    const resolved =
        readArgumentRecord<PickPathsArgumentsType>(pickPathsArguments);
    if (resolved === undefined) return undefined;

    if (!isObjectLikeValue(resolved.object) || !Array.isArray(resolved.paths)) {
        return undefined;
    }

    const pathStyle = readChoice({
        functionName: "pickPaths",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "pickPaths",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const result = createMirror(resolved.object);
    for (const path of resolved.paths) {
        const segments = resolvePathSegments({
            path,
            pathStyle,
            pathDelimiter,
        });
        if (segments === undefined || segments.length === 0) {
            continue;
        }

        const lookup = readPathSegments({
            root: resolved.object,
            segments,
            inherited: false,
            prototypeKeys: "skip",
        });
        if (!lookup.found) {
            continue;
        }
        copyPath({
            source: resolved.object,
            result,
            segments,
            value: lookup.value,
        });
    }

    return result;
}

/**
 * Writes `value` into `result` along `segments`, mirroring `source`.
 *
 * Containers that `result` does not have yet are created like the container
 * `source` has at that place. The walk stops when an ancestor was already
 * copied whole, because that copy already holds `value`. `result` is edited
 * in place. The containers on its path were created by `pickPaths`, never
 * taken from `source`.
 *
 * @param source - The input, which is only read.
 * @param result - The projection being built. This value is mutated.
 * @param segments - A non-empty path that exists in `source`.
 * @param value - The value `source` holds at `segments`.
 */
function copyPath({
    source,
    result,
    segments,
    value,
}: {
    source: object;
    result: object;
    segments: readonly PathSegmentType[];
    value: unknown;
}): void {
    let from: unknown = source;
    let into = result;
    const lastIndex = segments.length - 1;
    for (let index = 0; index < lastIndex; index += 1) {
        const segment = segments[index] as PathSegmentType;
        const key = containerKey({ container: into, segment });
        from = readPathSegments({
            root: from,
            segments: [segment],
            inherited: false,
            prototypeKeys: "skip",
        }).value;
        const existing = readOwnProperty({ value: into, key });
        if (existing === from) return;

        const next =
            existing === undefined ? createMirror(from as object) : existing;
        if (existing === undefined) {
            writeOwnProperty({
                functionName: "pickPaths",
                target: into,
                key,
                value: next,
                prototypeKeys: "skip",
            });
        }
        into = next as object;
    }

    writeOwnProperty({
        functionName: "pickPaths",
        target: into,
        key: containerKey({
            container: into,
            segment: segments[lastIndex] as PathSegmentType,
        }),
        value,
        prototypeKeys: "skip",
    });
}

/**
 * An empty container of the same kind as `source`.
 *
 * @param source - An array, or any other object-like value.
 * @returns A new array for an array, otherwise a new dictionary that has the
 * same prototype kind as `source`.
 */
function createMirror(source: object): object {
    return Array.isArray(source) ? [] : createDictionary(source);
}

/**
 * The key that addresses `segment` in `container`.
 *
 * @returns The numeric index for an array and an index segment, otherwise the segment itself.
 */
function containerKey({
    container,
    segment,
}: {
    container: object;
    segment: PathSegmentType;
}): PropertyKey {
    if (Array.isArray(container)) {
        return arrayIndexFromSegment(segment) ?? segment;
    }

    return segment;
}
